const Bid = require('../models/Bid');
const { BID_STATUS } = require('../models/Bid');
const Tender = require('../models/Tender');
const { TENDER_STATUS } = require('../models/Tender');
const VendorProfile = require('../models/VendorProfile');
const Award = require('../models/Award');
const { successResponse, errorResponse, paginatedResponse } = require('../utils/apiResponse');
const { createAuditLog } = require('../utils/auditLogger');
const { createNotification, notifyAdmins, NOTIFICATION_TYPES } = require('../utils/notificationService');
const { AUDIT_ACTIONS } = require('../models/AuditLog');
const { createBidWithAdminEmails } = require('../utils/bidSubmission');

// @desc    Submit a bid for a tender
// @route   POST /api/tenders/:tenderId/bids
// @access  Vendor (Approved only)
const submitBid = async (req, res) => {
  try {
    const { tenderId } = req.params;

    // Check vendor is approved
    const vendorProfile = await VendorProfile.findOne({ userId: req.user._id });
    if (!vendorProfile || vendorProfile.approvalStatus !== 'APPROVED') {
      return errorResponse(res, 'Your account must be approved before submitting bids.', 403);
    }

    // Fetch tender and check status
    const tender = await Tender.findById(tenderId);
    if (!tender) {
      return errorResponse(res, 'Tender not found.', 404);
    }

    if (tender.status !== TENDER_STATUS.OPEN) {
      return errorResponse(res, 'Bidding is not open for this tender.', 400);
    }

    // Backend deadline enforcement
    if (new Date() > tender.biddingEndDate) {
      return errorResponse(res, 'Tender bidding has already closed.', 400);
    }

    // Check for existing bid (no duplicates)
    const existingBid = await Bid.findOne({ tenderId, vendorId: req.user._id });
    if (existingBid) {
      return errorResponse(res, 'You have already submitted a bid for this tender. Please edit your existing bid.', 400);
    }

    const {
      unitPrice, quantity, vat, deliveryCharge, deliveryTime,
      productBrand, warranty, paymentTerms, validityPeriod, remarks,
      supportingDocument,
    } = req.body;

    const parsedUnitPrice = Number(unitPrice);
    const parsedQuantity = Number(quantity || tender.quantity);
    const parsedVat = Number(vat || 0);
    const parsedDeliveryCharge = Number(deliveryCharge || 0);

    if (parsedUnitPrice <= 0) {
      return errorResponse(res, 'Unit price must be greater than 0.', 400);
    }

    const subtotal = parsedUnitPrice * parsedQuantity;
    const totalAmount = subtotal + parsedVat + parsedDeliveryCharge;

    const { bid, admins } = await createBidWithAdminEmails({
      tenderId,
      vendorId: req.user._id,
      unitPrice: parsedUnitPrice,
      quantity: parsedQuantity,
      subtotal,
      vat: parsedVat,
      deliveryCharge: parsedDeliveryCharge,
      totalAmount,
      deliveryTime: Number(deliveryTime),
      productBrand: productBrand || '',
      warranty: warranty || '',
      paymentTerms: paymentTerms || '',
      validityPeriod: Number(validityPeriod),
      remarks: remarks || '',
      supportingDocument: supportingDocument || { name: '', fileUrl: '' },
      status: BID_STATUS.SUBMITTED,
      submittedAt: new Date(),
    }, tender, vendorProfile, req.user);

    // Notify admins about new bid
    await notifyAdmins(
      admins.map((a) => a._id),
      {
        title: 'New Bid Submitted',
        message: `${vendorProfile.companyName} submitted a bid for ${tender.title} (${tender.referenceNumber}).`,
        type: NOTIFICATION_TYPES.NEW_BID_SUBMITTED,
        relatedEntity: { entityType: 'Bid', entityId: bid._id },
      }
    );

    // Notify the vendor
    await createNotification({
      userId: req.user._id,
      title: 'Bid Submitted Successfully',
      message: `Your bid for ${tender.title} (${tender.referenceNumber}) has been successfully submitted.`,
      type: NOTIFICATION_TYPES.BID_SUBMITTED,
      relatedEntity: { entityType: 'Bid', entityId: bid._id },
    });

    await createAuditLog({
      userId: req.user._id,
      action: AUDIT_ACTIONS.BID_SUBMITTED,
      entityType: 'Bid',
      entityId: bid._id,
      description: `${vendorProfile.companyName} submitted bid for tender ${tender.referenceNumber}`,
      ipAddress: req.ip,
    });

    return successResponse(res, 'Bid submitted successfully.', bid, 201);
  } catch (err) {
    if (err.code === 11000) {
      return errorResponse(res, 'You have already submitted a bid for this tender.', 400);
    }
    return errorResponse(res, err.message || 'Server error submitting bid.', 500);
  }
};

// @desc    Get all bids for a tender (admin sees all, vendor sees own only)
// @route   GET /api/tenders/:tenderId/bids
// @access  Protected
const getBidsForTender = async (req, res) => {
  try {
    const { tenderId } = req.params;
    const tender = await Tender.findById(tenderId);
    if (!tender) {
      return errorResponse(res, 'Tender not found.', 404);
    }

    let bids;
    if (req.user.role === 'ADMIN') {
      // Admin sees all bids with vendor details
      bids = await Bid.find({ tenderId })
        .populate('vendorId', 'name email')
        .sort({ totalAmount: 1 });

      // Attach vendor profile to each bid
      const vendorUserIds = bids.map((b) => b.vendorId?._id).filter(Boolean);
      const vendorProfiles = await VendorProfile.find({
        userId: { $in: vendorUserIds },
      });

      const profileMap = {};
      vendorProfiles.forEach((p) => {
        profileMap[p.userId.toString()] = p;
      });

      bids = bids.map((bid) => {
        const bidObj = bid.toObject();
        const vendorUserId = bid.vendorId?._id?.toString();
        bidObj.vendorProfile = profileMap[vendorUserId] || null;
        return bidObj;
      });
    } else {
      // Vendor sees only their own bid
      bids = await Bid.find({ tenderId, vendorId: req.user._id });
    }

    return successResponse(res, 'Bids fetched.', { bids, tender });
  } catch (err) {
    console.error('Error fetching bids:', err);
    return errorResponse(res, 'Server error fetching bids.', 500);
  }
};

// @desc    Get vendor's own bids
// @route   GET /api/bids/my
// @access  Vendor
const getMyBids = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const total = await Bid.countDocuments({ vendorId: req.user._id });
    const bids = await Bid.find({ vendorId: req.user._id })
      .populate('tenderId', 'referenceNumber title productName quantity unit biddingEndDate status')
      .sort({ submittedAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    return paginatedResponse(res, 'Bids fetched.', bids, {
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
      limit: Number(limit),
    });
  } catch (err) {
    return errorResponse(res, 'Server error fetching bids.', 500);
  }
};

// @desc    Update a bid (vendor can edit while tender is still open)
// @route   PUT /api/bids/:id
// @access  Vendor
const updateBid = async (req, res) => {
  try {
    const bid = await Bid.findById(req.params.id);
    if (!bid) {
      return errorResponse(res, 'Bid not found.', 404);
    }

    // Only the bid owner can update
    if (bid.vendorId.toString() !== req.user._id.toString()) {
      return errorResponse(res, 'Access denied.', 403);
    }

    const tender = await Tender.findById(bid.tenderId);
    if (!tender) {
      return errorResponse(res, 'Tender not found.', 404);
    }

    // Bids can only be edited while tender is open
    if (tender.status !== TENDER_STATUS.OPEN) {
      return errorResponse(res, 'Bids can only be edited while the tender is open.', 400);
    }

    // Backend deadline check
    if (new Date() > tender.biddingEndDate) {
      return errorResponse(res, 'Tender bidding has closed. Bids can no longer be modified.', 400);
    }

    const {
      unitPrice, quantity, vat, deliveryCharge, deliveryTime,
      productBrand, warranty, paymentTerms, validityPeriod, remarks,
      supportingDocument,
    } = req.body;

    const parsedUnitPrice = Number(unitPrice || bid.unitPrice);
    const parsedQuantity = Number(quantity || bid.quantity);
    const parsedVat = Number(vat !== undefined ? vat : bid.vat);
    const parsedDeliveryCharge = Number(deliveryCharge !== undefined ? deliveryCharge : bid.deliveryCharge);

    const subtotal = parsedUnitPrice * parsedQuantity;
    const totalAmount = subtotal + parsedVat + parsedDeliveryCharge;

    bid.unitPrice = parsedUnitPrice;
    bid.quantity = parsedQuantity;
    bid.subtotal = subtotal;
    bid.vat = parsedVat;
    bid.deliveryCharge = parsedDeliveryCharge;
    bid.totalAmount = totalAmount;
    if (deliveryTime) bid.deliveryTime = Number(deliveryTime);
    if (productBrand !== undefined) bid.productBrand = productBrand;
    if (warranty !== undefined) bid.warranty = warranty;
    if (paymentTerms !== undefined) bid.paymentTerms = paymentTerms;
    if (validityPeriod) bid.validityPeriod = Number(validityPeriod);
    if (remarks !== undefined) bid.remarks = remarks;
    if (supportingDocument) bid.supportingDocument = supportingDocument;

    await bid.save();

    await createAuditLog({
      userId: req.user._id,
      action: AUDIT_ACTIONS.BID_UPDATED,
      entityType: 'Bid',
      entityId: bid._id,
      description: `Vendor updated bid for tender ${tender.referenceNumber}`,
      ipAddress: req.ip,
    });

    return successResponse(res, 'Bid updated successfully.', bid);
  } catch (err) {
    return errorResponse(res, 'Server error updating bid.', 500);
  }
};

// @desc    Get a specific bid by ID
// @route   GET /api/bids/:id
// @access  Protected
const getBidById = async (req, res) => {
  try {
    const bid = await Bid.findById(req.params.id).populate(
      'tenderId',
      'referenceNumber title productName quantity unit biddingEndDate status'
    );

    if (!bid) {
      return errorResponse(res, 'Bid not found.', 404);
    }

    // Vendors can only see their own bids
    if (req.user.role === 'VENDOR' && bid.vendorId.toString() !== req.user._id.toString()) {
      return errorResponse(res, 'Access denied.', 403);
    }

    return successResponse(res, 'Bid fetched.', bid);
  } catch (err) {
    return errorResponse(res, 'Server error fetching bid.', 500);
  }
};

module.exports = { submitBid, getBidsForTender, getMyBids, updateBid, getBidById };
