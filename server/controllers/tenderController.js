const Tender = require('../models/Tender');
const { TENDER_STATUS } = require('../models/Tender');
const Bid = require('../models/Bid');
const User = require('../models/User');
const VendorProfile = require('../models/VendorProfile');
const { successResponse, errorResponse, paginatedResponse } = require('../utils/apiResponse');
const { createAuditLog } = require('../utils/auditLogger');
const { createNotification, notifyVendors, NOTIFICATION_TYPES } = require('../utils/notificationService');
const { AUDIT_ACTIONS } = require('../models/AuditLog');

// @desc    Create tender (admin)
// @route   POST /api/tenders
// @access  Admin
const createTender = async (req, res) => {
  try {
    const referenceNumber = await Tender.generateReferenceNumber();

    const {
      title, productName, category, description, quantity, unit,
      specifications, brandPreference, deliveryLocation, deliveryDeadline,
      additionalRequirements, termsAndConditions, referenceRate, currency,
      taxIncluded, deliveryChargesIncluded, biddingStartDate, biddingEndDate,
    } = req.body;

    // Validate dates
    const now = new Date();
    const endDate = new Date(biddingEndDate);

    if (endDate <= now) {
      return errorResponse(res, 'Bidding end date must be in the future.', 400);
    }

    if (biddingStartDate && new Date(biddingStartDate) >= endDate) {
      return errorResponse(res, 'Bidding start date must be before bidding end date.', 400);
    }

    const tender = await Tender.create({
      referenceNumber,
      title,
      productName,
      category,
      description,
      quantity: Number(quantity),
      unit,
      specifications,
      brandPreference: brandPreference || '',
      deliveryLocation,
      deliveryDeadline: new Date(deliveryDeadline),
      additionalRequirements: additionalRequirements || '',
      termsAndConditions: termsAndConditions || '',
      referenceRate: referenceRate ? Number(referenceRate) : undefined,
      currency: currency || 'NPR',
      taxIncluded: Boolean(taxIncluded),
      deliveryChargesIncluded: Boolean(deliveryChargesIncluded),
      biddingStartDate: biddingStartDate ? new Date(biddingStartDate) : undefined,
      biddingEndDate: endDate,
      status: TENDER_STATUS.DRAFT,
      createdBy: req.user._id,
    });

    await createAuditLog({
      userId: req.user._id,
      action: AUDIT_ACTIONS.TENDER_CREATED,
      entityType: 'Tender',
      entityId: tender._id,
      description: `Admin created tender ${referenceNumber}: ${title}`,
      ipAddress: req.ip,
    });

    return successResponse(res, 'Tender created successfully.', tender, 201);
  } catch (err) {
    return errorResponse(res, err.message || 'Server error creating tender.', 500);
  }
};

// @desc    Get all tenders
// @route   GET /api/tenders
// @access  Protected
const getTenders = async (req, res) => {
  try {
    const { status, category, search, page = 1, limit = 20 } = req.query;

    const filter = {};

    // Vendors only see published/open/closed/awarded tenders
    if (req.user.role === 'VENDOR') {
      filter.status = { $in: [TENDER_STATUS.PUBLISHED, TENDER_STATUS.OPEN, TENDER_STATUS.CLOSED, TENDER_STATUS.UNDER_REVIEW, TENDER_STATUS.AWARDED] };
    }

    if (status) {
      if (req.user.role === 'VENDOR') {
        // Allow vendor to filter within allowed statuses
        const allowedForVendor = [TENDER_STATUS.PUBLISHED, TENDER_STATUS.OPEN, TENDER_STATUS.CLOSED, TENDER_STATUS.UNDER_REVIEW, TENDER_STATUS.AWARDED];
        if (!allowedForVendor.includes(status)) {
          return errorResponse(res, 'Invalid status filter.', 400);
        }
        filter.status = status;
      } else {
        filter.status = status;
      }
    }

    if (category) filter.category = { $regex: category, $options: 'i' };
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { productName: { $regex: search, $options: 'i' } },
        { referenceNumber: { $regex: search, $options: 'i' } },
      ];
    }

    const skip = (Number(page) - 1) * Number(limit);
    const total = await Tender.countDocuments(filter);
    const tenders = await Tender.find(filter)
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    // Check and update expired tenders
    await checkAndCloseExpiredTenders();

    return paginatedResponse(res, 'Tenders fetched.', tenders, {
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
      limit: Number(limit),
    });
  } catch (err) {
    return errorResponse(res, 'Server error fetching tenders.', 500);
  }
};

// @desc    Get single tender
// @route   GET /api/tenders/:id
// @access  Protected
const getTenderById = async (req, res) => {
  try {
    await checkAndCloseExpiredTenders();

    const tender = await Tender.findById(req.params.id).populate('createdBy', 'name email');
    if (!tender) {
      return errorResponse(res, 'Tender not found.', 404);
    }

    // Vendors cannot see draft/cancelled tenders
    if (
      req.user.role === 'VENDOR' &&
      [TENDER_STATUS.DRAFT, TENDER_STATUS.CANCELLED].includes(tender.status)
    ) {
      return errorResponse(res, 'Tender not found.', 404);
    }

    // If vendor, attach their own bid if exists
    let myBid = null;
    if (req.user.role === 'VENDOR') {
      myBid = await Bid.findOne({ tenderId: tender._id, vendorId: req.user._id });
    }

    return successResponse(res, 'Tender fetched.', { tender, myBid });
  } catch (err) {
    return errorResponse(res, 'Server error fetching tender.', 500);
  }
};

// @desc    Update tender (admin, only draft)
// @route   PUT /api/tenders/:id
// @access  Admin
const updateTender = async (req, res) => {
  try {
    const tender = await Tender.findById(req.params.id);
    if (!tender) {
      return errorResponse(res, 'Tender not found.', 404);
    }

    if (tender.status !== TENDER_STATUS.DRAFT) {
      return errorResponse(res, 'Only draft tenders can be edited.', 400);
    }

    const allowedFields = [
      'title', 'productName', 'category', 'description', 'quantity', 'unit',
      'specifications', 'brandPreference', 'deliveryLocation', 'deliveryDeadline',
      'additionalRequirements', 'termsAndConditions', 'referenceRate', 'currency',
      'taxIncluded', 'deliveryChargesIncluded', 'biddingStartDate', 'biddingEndDate',
    ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        if (['quantity', 'referenceRate', 'yearsInBusiness'].includes(field)) {
          tender[field] = Number(req.body[field]);
        } else if (['deliveryDeadline', 'biddingStartDate', 'biddingEndDate'].includes(field)) {
          tender[field] = new Date(req.body[field]);
        } else {
          tender[field] = req.body[field];
        }
      }
    });

    // Validate bidding dates
    if (tender.biddingEndDate <= new Date()) {
      return errorResponse(res, 'Bidding end date must be in the future.', 400);
    }

    await tender.save();
    return successResponse(res, 'Tender updated successfully.', tender);
  } catch (err) {
    return errorResponse(res, 'Server error updating tender.', 500);
  }
};

// @desc    Publish tender (admin)
// @route   PATCH /api/tenders/:id/publish
// @access  Admin
const publishTender = async (req, res) => {
  try {
    const tender = await Tender.findById(req.params.id);
    if (!tender) {
      return errorResponse(res, 'Tender not found.', 404);
    }

    if (tender.status !== TENDER_STATUS.DRAFT) {
      return errorResponse(res, 'Only draft tenders can be published.', 400);
    }

    if (tender.biddingEndDate <= new Date()) {
      return errorResponse(res, 'Cannot publish tender: Bidding end date has already passed.', 400);
    }

    tender.status = TENDER_STATUS.PUBLISHED;
    tender.publishedAt = new Date();

    // If bidding start date is now or past, mark as OPEN
    if (!tender.biddingStartDate || tender.biddingStartDate <= new Date()) {
      tender.status = TENDER_STATUS.OPEN;
    }

    await tender.save();

    // Notify all approved vendors
    const approvedVendors = await VendorProfile.find({ approvalStatus: 'APPROVED' }).select('userId');
    const vendorIds = approvedVendors.map((v) => v.userId);
    await notifyVendors(vendorIds, {
      title: 'New Tender Available',
      message: `A new tender has been published: ${tender.title} (${tender.referenceNumber}). Bidding closes on ${tender.biddingEndDate.toLocaleDateString()}.`,
      type: NOTIFICATION_TYPES.NEW_TENDER,
      relatedEntity: { entityType: 'Tender', entityId: tender._id },
    });

    await createAuditLog({
      userId: req.user._id,
      action: AUDIT_ACTIONS.TENDER_PUBLISHED,
      entityType: 'Tender',
      entityId: tender._id,
      description: `Admin ${req.user.email} published tender ${tender.referenceNumber}`,
      ipAddress: req.ip,
    });

    return successResponse(res, 'Tender published successfully.', tender);
  } catch (err) {
    return errorResponse(res, 'Server error publishing tender.', 500);
  }
};

// @desc    Close tender (admin manual close)
// @route   PATCH /api/tenders/:id/close
// @access  Admin
const closeTender = async (req, res) => {
  try {
    const tender = await Tender.findById(req.params.id);
    if (!tender) {
      return errorResponse(res, 'Tender not found.', 404);
    }

    const closableStatuses = [TENDER_STATUS.PUBLISHED, TENDER_STATUS.OPEN];
    if (!closableStatuses.includes(tender.status)) {
      return errorResponse(res, 'Only published or open tenders can be closed.', 400);
    }

    tender.status = TENDER_STATUS.CLOSED;
    tender.closedAt = new Date();
    tender.closedBy = req.user._id;
    await tender.save();

    await createAuditLog({
      userId: req.user._id,
      action: AUDIT_ACTIONS.TENDER_CLOSED,
      entityType: 'Tender',
      entityId: tender._id,
      description: `Admin ${req.user.email} manually closed tender ${tender.referenceNumber}`,
      ipAddress: req.ip,
    });

    return successResponse(res, 'Bidding closed successfully.', tender);
  } catch (err) {
    return errorResponse(res, 'Server error closing tender.', 500);
  }
};

// @desc    Cancel tender (admin)
// @route   PATCH /api/tenders/:id/cancel
// @access  Admin
const cancelTender = async (req, res) => {
  try {
    const tender = await Tender.findById(req.params.id);
    if (!tender) {
      return errorResponse(res, 'Tender not found.', 404);
    }

    const nonCancellable = [TENDER_STATUS.AWARDED, TENDER_STATUS.CANCELLED];
    if (nonCancellable.includes(tender.status)) {
      return errorResponse(res, 'This tender cannot be cancelled.', 400);
    }

    tender.status = TENDER_STATUS.CANCELLED;
    await tender.save();

    await createAuditLog({
      userId: req.user._id,
      action: AUDIT_ACTIONS.TENDER_CANCELLED,
      entityType: 'Tender',
      entityId: tender._id,
      description: `Admin ${req.user.email} cancelled tender ${tender.referenceNumber}`,
      ipAddress: req.ip,
    });

    return successResponse(res, 'Tender cancelled.', tender);
  } catch (err) {
    return errorResponse(res, 'Server error cancelling tender.', 500);
  }
};

// @desc    Get admin dashboard stats
// @route   GET /api/tenders/stats
// @access  Admin
const getAdminStats = async (req, res) => {
  try {
    const [
      totalVendors,
      pendingVendors,
      activeTenders,
      closedTenders,
      totalBids,
      awardedTenders,
    ] = await Promise.all([
      require('../models/VendorProfile').countDocuments(),
      require('../models/VendorProfile').countDocuments({ approvalStatus: 'PENDING' }),
      Tender.countDocuments({ status: { $in: [TENDER_STATUS.PUBLISHED, TENDER_STATUS.OPEN] } }),
      Tender.countDocuments({ status: { $in: [TENDER_STATUS.CLOSED, TENDER_STATUS.UNDER_REVIEW] } }),
      Bid.countDocuments(),
      Tender.countDocuments({ status: TENDER_STATUS.AWARDED }),
    ]);

    return successResponse(res, 'Stats fetched.', {
      totalVendors,
      pendingVendors,
      activeTenders,
      closedTenders,
      totalBids,
      awardedTenders,
    });
  } catch (err) {
    return errorResponse(res, 'Server error fetching stats.', 500);
  }
};

// @desc    Get vendor dashboard stats
// @route   GET /api/tenders/vendor-stats
// @access  Vendor
const getVendorStats = async (req, res) => {
  try {
    const { BID_STATUS } = require('../models/Bid');

    const [
      availableTenders,
      activeBids,
      submittedBids,
      wonTenders,
      closingSoon,
    ] = await Promise.all([
      Tender.countDocuments({ status: TENDER_STATUS.OPEN }),
      Bid.countDocuments({ vendorId: req.user._id, status: BID_STATUS.SUBMITTED }),
      Bid.countDocuments({ vendorId: req.user._id }),
      Bid.countDocuments({ vendorId: req.user._id, status: BID_STATUS.WINNING }),
      Tender.countDocuments({
        status: TENDER_STATUS.OPEN,
        biddingEndDate: { $lte: new Date(Date.now() + 48 * 60 * 60 * 1000) },
      }),
    ]);

    return successResponse(res, 'Vendor stats fetched.', {
      availableTenders,
      activeBids,
      submittedBids,
      wonTenders,
      closingSoon,
    });
  } catch (err) {
    return errorResponse(res, 'Server error fetching vendor stats.', 500);
  }
};

// Internal: auto-close expired tenders
const checkAndCloseExpiredTenders = async () => {
  try {
    await Tender.updateMany(
      {
        status: { $in: [TENDER_STATUS.PUBLISHED, TENDER_STATUS.OPEN] },
        biddingEndDate: { $lte: new Date() },
      },
      { $set: { status: TENDER_STATUS.CLOSED, closedAt: new Date() } }
    );

    // Auto-open published tenders whose start date has passed
    await Tender.updateMany(
      {
        status: TENDER_STATUS.PUBLISHED,
        biddingStartDate: { $lte: new Date() },
      },
      { $set: { status: TENDER_STATUS.OPEN } }
    );
  } catch (err) {
    console.error('Error auto-closing tenders:', err.message);
  }
};

// @desc    Get recent activity for admin dashboard
// @route   GET /api/tenders/activity
// @access  Admin
const getRecentActivity = async (req, res) => {
  try {
    const AuditLog = require('../models/AuditLog');
    const recentActivity = await AuditLog.find()
      .populate('userId', 'name email role')
      .sort({ timestamp: -1 })
      .limit(20);

    return successResponse(res, 'Recent activity fetched.', recentActivity);
  } catch (err) {
    return errorResponse(res, 'Server error fetching activity.', 500);
  }
};

// @desc    Delete tender (admin)
// @route   DELETE /api/tenders/:id
// @access  Admin
const deleteTender = async (req, res) => {
  try {
    const tender = await Tender.findById(req.params.id);
    
    if (!tender) {
      return errorResponse(res, 'Tender not found.', 404);
    }

    // Check if tender has been awarded - prevent deletion
    if (tender.status === TENDER_STATUS.AWARDED) {
      return errorResponse(res, 'Cannot delete an awarded tender. This tender has completed the procurement process.', 400);
    }

    // Check if there are bids
    const bidCount = await Bid.countDocuments({ tenderId: tender._id });
    
    if (bidCount > 0) {
      return errorResponse(res, 'Cannot delete a tender that has received bids. Please cancel the tender instead.', 400);
    }

    // Only allow deletion of DRAFT and CANCELLED tenders
    if (![TENDER_STATUS.DRAFT, TENDER_STATUS.CANCELLED].includes(tender.status)) {
      return errorResponse(res, 'Only draft or cancelled tenders without bids can be deleted. Please cancel the tender instead.', 400);
    }

    const referenceNumber = tender.referenceNumber;
    const title = tender.title;
    
    await Tender.findByIdAndDelete(req.params.id);

    await createAuditLog({
      userId: req.user._id,
      action: AUDIT_ACTIONS.TENDER_DELETED || 'TENDER_DELETED',
      entityType: 'Tender',
      entityId: tender._id,
      description: `Deleted tender ${referenceNumber}: ${title}`,
      ipAddress: req.ip,
    });

    return successResponse(res, 'Tender deleted successfully.');
  } catch (err) {
    return errorResponse(res, 'Server error deleting tender.', 500);
  }
};

module.exports = {
  createTender,
  getTenders,
  getTenderById,
  updateTender,
  publishTender,
  closeTender,
  cancelTender,
  deleteTender,
  getAdminStats,
  getVendorStats,
  getRecentActivity,
  checkAndCloseExpiredTenders,
};
