const Award = require('../models/Award');
const Bid = require('../models/Bid');
const { BID_STATUS } = require('../models/Bid');
const Tender = require('../models/Tender');
const { TENDER_STATUS } = require('../models/Tender');
const VendorProfile = require('../models/VendorProfile');
const User = require('../models/User');
const { successResponse, errorResponse } = require('../utils/apiResponse');
const { createAuditLog } = require('../utils/auditLogger');
const { createNotification, notifyVendors, NOTIFICATION_TYPES } = require('../utils/notificationService');
const { AUDIT_ACTIONS } = require('../models/AuditLog');

// @desc    Award a tender to a vendor
// @route   POST /api/tenders/:tenderId/award
// @access  Admin
const awardTender = async (req, res) => {
  try {
    const { tenderId } = req.params;
    const { bidId, remarks } = req.body;

    if (!bidId) {
      return errorResponse(res, 'Bid ID is required to award a tender.', 400);
    }

    const tender = await Tender.findById(tenderId);
    if (!tender) {
      return errorResponse(res, 'Tender not found.', 404);
    }

    if (![TENDER_STATUS.CLOSED, TENDER_STATUS.UNDER_REVIEW].includes(tender.status)) {
      return errorResponse(res, 'Tender must be closed or under review before awarding.', 400);
    }

    // Check no existing award
    const existingAward = await Award.findOne({ tenderId });
    if (existingAward) {
      return errorResponse(res, 'This tender has already been awarded.', 400);
    }

    const winningBid = await Bid.findById(bidId);
    if (!winningBid) {
      return errorResponse(res, 'Bid not found.', 404);
    }

    if (winningBid.tenderId.toString() !== tenderId) {
      return errorResponse(res, 'Bid does not belong to this tender.', 400);
    }

    // Create the award record
    const award = await Award.create({
      tenderId,
      bidId,
      vendorId: winningBid.vendorId,
      awardedBy: req.user._id,
      awardAmount: winningBid.totalAmount,
      remarks: remarks || '',
      awardedAt: new Date(),
    });

    // Update tender status
    tender.status = TENDER_STATUS.AWARDED;
    await tender.save();

    // Update winning bid status
    winningBid.status = BID_STATUS.WINNING;
    await winningBid.save();

    // Update all other bids to NOT_SELECTED
    await Bid.updateMany(
      { tenderId, _id: { $ne: bidId } },
      { $set: { status: BID_STATUS.NOT_SELECTED } }
    );

    // Notify winning vendor
    const winnerProfile = await VendorProfile.findOne({ userId: winningBid.vendorId });
    await createNotification({
      userId: winningBid.vendorId,
      title: '🎉 Tender Awarded to You!',
      message: `Congratulations! Your bid for ${tender.title} (${tender.referenceNumber}) has been selected. Award amount: NPR ${winningBid.totalAmount.toLocaleString()}.`,
      type: NOTIFICATION_TYPES.TENDER_AWARDED,
      relatedEntity: { entityType: 'Tender', entityId: tender._id },
    });

    // Notify non-winning vendors
    const losingBids = await Bid.find({ tenderId, _id: { $ne: bidId } }).distinct('vendorId');
    await notifyVendors(losingBids, {
      title: 'Tender Result Available',
      message: `The tender ${tender.title} (${tender.referenceNumber}) has been awarded. Thank you for your participation.`,
      type: NOTIFICATION_TYPES.TENDER_NOT_SELECTED,
      relatedEntity: { entityType: 'Tender', entityId: tender._id },
    });

    await createAuditLog({
      userId: req.user._id,
      action: AUDIT_ACTIONS.TENDER_AWARDED,
      entityType: 'Award',
      entityId: award._id,
      description: `Admin ${req.user.email} awarded tender ${tender.referenceNumber} to ${winnerProfile?.companyName || 'vendor'}`,
      ipAddress: req.ip,
    });

    const populatedAward = await Award.findById(award._id)
      .populate('tenderId', 'referenceNumber title productName')
      .populate('vendorId', 'name email')
      .populate('bidId')
      .populate('awardedBy', 'name email');

    return successResponse(res, 'Tender awarded successfully.', populatedAward, 201);
  } catch (err) {
    return errorResponse(res, err.message || 'Server error awarding tender.', 500);
  }
};

// @desc    Get award for a tender
// @route   GET /api/tenders/:tenderId/award
// @access  Protected
const getAward = async (req, res) => {
  try {
    const { tenderId } = req.params;

    const award = await Award.findOne({ tenderId })
      .populate('tenderId', 'referenceNumber title productName quantity unit')
      .populate('vendorId', 'name email')
      .populate('bidId')
      .populate('awardedBy', 'name email');

    if (!award) {
      return errorResponse(res, 'No award found for this tender.', 404);
    }

    // Vendors can only see award details if it's their own
    if (req.user.role === 'VENDOR' && award.vendorId._id.toString() !== req.user._id.toString()) {
      // Return limited info
      return successResponse(res, 'Award found.', { awarded: true, isWinner: false });
    }

    // Attach vendor profile for admin
    if (req.user.role === 'ADMIN') {
      const vendorProfile = await VendorProfile.findOne({ userId: award.vendorId._id });
      const awardObj = award.toObject();
      awardObj.vendorProfile = vendorProfile;
      return successResponse(res, 'Award fetched.', awardObj);
    }

    return successResponse(res, 'Award fetched.', award);
  } catch (err) {
    return errorResponse(res, 'Server error fetching award.', 500);
  }
};

// @desc    Get all awards (admin)
// @route   GET /api/awards
// @access  Admin
const getAllAwards = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const total = await Award.countDocuments();
    const awards = await Award.find()
      .populate('tenderId', 'referenceNumber title productName quantity unit')
      .populate('vendorId', 'name email')
      .populate('bidId', 'totalAmount deliveryTime')
      .populate('awardedBy', 'name email')
      .sort({ awardedAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    // Attach vendor profiles
    const vendorProfiles = await VendorProfile.find({
      userId: { $in: awards.map((a) => a.vendorId?._id) },
    });
    const profileMap = {};
    vendorProfiles.forEach((p) => { profileMap[p.userId.toString()] = p; });

    const enrichedAwards = awards.map((a) => {
      const obj = a.toObject();
      obj.vendorProfile = profileMap[a.vendorId?._id?.toString()] || null;
      return obj;
    });

    return successResponse(res, 'Awards fetched.', { awards: enrichedAwards, total });
  } catch (err) {
    return errorResponse(res, 'Server error fetching awards.', 500);
  }
};

module.exports = { awardTender, getAward, getAllAwards };
