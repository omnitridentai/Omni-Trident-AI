const User = require('../models/User');
const { isFinanceVerified } = require('../utils/paymentReview');
const mongoose = require('mongoose');
const EmailJob = require('../models/EmailJob');
const emailService = require('../utils/emailService');
const VendorProfile = require('../models/VendorProfile');
const { clearVendorUploads } = require('../utils/clearVendorUploads');
const { parseVendorProducts } = require('../utils/vendorProducts');
const { successResponse, errorResponse, paginatedResponse } = require('../utils/apiResponse');
const { createAuditLog } = require('../utils/auditLogger');
const { createNotification, NOTIFICATION_TYPES } = require('../utils/notificationService');
const { AUDIT_ACTIONS } = require('../models/AuditLog');

// @desc    Get all vendors (admin only)
// @route   GET /api/vendors
// @access  Admin
const getVendors = async (req, res) => {
  try {
    const { status, search, category, page = 1, limit = 20 } = req.query;

    const filter = {};
    if (status) filter.approvalStatus = status;
    if (category) filter.productCategories = { $in: [category] };
    if (search) {
      filter.$or = [
        { companyName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { contactPerson: { $regex: search, $options: 'i' } },
      ];
    }

    const skip = (Number(page) - 1) * Number(limit);
    const total = await VendorProfile.countDocuments(filter);
    const vendors = await VendorProfile.find(filter)
      .populate('userId', 'name email status createdAt lastLogin')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    return paginatedResponse(res, 'Vendors fetched.', vendors, {
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
      limit: Number(limit),
    });
  } catch (err) {
    return errorResponse(res, 'Server error fetching vendors.', 500);
  }
};

// @desc    Get single vendor (admin only)
// @route   GET /api/vendors/:id
// @access  Admin
const getVendorById = async (req, res) => {
  try {
    const vendor = await VendorProfile.findById(req.params.id).populate(
      'userId',
      'name email status createdAt lastLogin'
    );

    if (!vendor) {
      return errorResponse(res, 'Vendor not found.', 404);
    }

    return successResponse(res, 'Vendor fetched.', vendor);
  } catch (err) {
    return errorResponse(res, 'Server error fetching vendor.', 500);
  }
};

// @desc    Update vendor status (admin only)
// @route   PATCH /api/vendors/:id/status
// @access  Admin
const updateVendorStatus = async (req, res) => {
  if (req.user?.role !== 'ADMIN') return errorResponse(res, 'Only the main admin can decide registrations.', 403);
  try {
    const { status, rejectionReason } = req.body;
    const validStatuses = ['PENDING', 'APPROVED', 'REJECTED', 'SUSPENDED'];

    if (!validStatuses.includes(status)) {
      return errorResponse(res, 'Invalid status value.', 400);
    }

    if (status === 'REJECTED' && (typeof rejectionReason !== 'string' || !rejectionReason.trim())) {
      return errorResponse(res, 'Rejection reason is required.', 400);
    }

    const vendor = await VendorProfile.findById(req.params.id);
    if (!vendor) {
      return errorResponse(res, 'Vendor not found.', 404);
    }

    const previousStatus = vendor.approvalStatus;
    if (previousStatus === status) return successResponse(res, `Vendor status is already ${status}.`, vendor);
    if (status === 'APPROVED' && req.body.documentsReviewed !== true) return errorResponse(res, 'Confirm that you reviewed the company information and documents before approval.', 400);
    if (status === 'APPROVED' && vendor.payment?.method && !isFinanceVerified(vendor.payment)) return errorResponse(res, 'Finance must verify the payment against hospital records before approval.', 400);
    if (status === 'APPROVED' && vendor.payment?.method && !vendor.payment.screenshot?.size) return errorResponse(res, 'A payment screenshot is required before approval.', 400);
    vendor.approvalStatus = status;
    // Registration decisions never overwrite the independent finance review.

    if (status === 'REJECTED') {
      vendor.rejectionReason = rejectionReason;
      clearVendorUploads(vendor);
    }

    if (status === 'APPROVED') {
      vendor.approvedAt = new Date();
      vendor.approvedBy = req.user._id;
      vendor.rejectionReason = '';
    }

    if (['APPROVED', 'REJECTED'].includes(status) && vendor.email) {
      await mongoose.connection.transaction(async (session) => {
        await vendor.save({ session });
        await EmailJob.create([emailService.decisionEmail(vendor, status, rejectionReason)], { session });
      });
      void emailService.flushEmailQueue();
    } else {
      await vendor.save();
    }

    // Determine notification type and message
    let notificationType = NOTIFICATION_TYPES.GENERAL;
    let notificationTitle = '';
    let notificationMessage = '';

    if (status === 'APPROVED') {
      notificationType = NOTIFICATION_TYPES.ACCOUNT_APPROVED;
      notificationTitle = 'Account Approved';
      notificationMessage =
        'Your vendor account has been approved. You can now log in and start participating in tenders.';
    } else if (status === 'REJECTED') {
      notificationType = NOTIFICATION_TYPES.ACCOUNT_REJECTED;
      notificationTitle = 'Account Rejected';
      notificationMessage = `Your vendor account registration has been rejected. Reason: ${rejectionReason}`;
    } else if (status === 'SUSPENDED') {
      notificationTitle = 'Account Suspended';
      notificationMessage = 'Your vendor account has been suspended. Please contact HAMS Hospital.';
    } else if (status === 'PENDING') {
      notificationTitle = 'Account Status Updated';
      notificationMessage = 'Your vendor account status has been updated.';
    }

    await createNotification({
      userId: vendor.userId,
      title: notificationTitle,
      message: notificationMessage,
      type: notificationType,
      relatedEntity: { entityType: 'VendorProfile', entityId: vendor._id },
    });

    // Audit log
    const actionMap = {
      APPROVED: AUDIT_ACTIONS.VENDOR_APPROVED,
      REJECTED: AUDIT_ACTIONS.VENDOR_REJECTED,
      SUSPENDED: AUDIT_ACTIONS.VENDOR_SUSPENDED,
    };

    if (actionMap[status]) {
      await createAuditLog({
        userId: req.user._id,
        action: actionMap[status],
        entityType: 'VendorProfile',
        entityId: vendor._id,
        description: `Admin ${req.user.email} changed vendor ${vendor.companyName} status from ${previousStatus} to ${status}${status === 'REJECTED' ? '; uploaded certificates and audit reports deleted' : ''}`,
        ipAddress: req.ip,
      });
    }

    return successResponse(res, `Vendor status updated to ${status}.`, vendor);
  } catch (err) {
    console.error('Vendor status update failed:', err.name, err.message);
    if (err.name === 'VersionError') return errorResponse(res, 'This vendor was updated by another reviewer. Refresh the page and review the latest status.', 409);
    return errorResponse(res, 'Server error updating vendor status.', 500);
  }
};

// @desc    Update vendor profile (vendor updates own profile)
// @route   PUT /api/vendors/:id
// @access  Vendor (own profile)
const updateVendorProfile = async (req, res) => {
  if (!['ADMIN', 'VENDOR'].includes(req.user?.role)) return errorResponse(res, 'Access denied.', 403);
  try {
    const vendor = await VendorProfile.findById(req.params.id);
    if (!vendor) {
      return errorResponse(res, 'Vendor profile not found.', 404);
    }

    // Vendors can only update their own profile
    if (req.user.role === 'VENDOR' && vendor.userId.toString() !== req.user._id.toString()) {
      return errorResponse(res, 'Access denied.', 403);
    }

    const {
      phone, address, city, district, province, website,
      businessType, description, brandsRepresented, hospitalExperience,
      productCategories,
    } = req.body;

    // Fields locked after approval for vendors
    const isApproved = vendor.approvalStatus === 'APPROVED';
    const isVendor = req.user.role === 'VENDOR';

    if (!isApproved || !isVendor) {
      if (req.body.companyName) vendor.companyName = req.body.companyName;
      if (req.body.registrationNumber) vendor.registrationNumber = req.body.registrationNumber;
      if (req.body.panVatNumber) vendor.panVatNumber = req.body.panVatNumber;
    }

    if (phone) vendor.phone = phone;
    if (address) vendor.address = address;
    if (city) vendor.city = city;
    if (district) vendor.district = district;
    if (province) vendor.province = province;
    if (website !== undefined) vendor.website = website;
    if (businessType) vendor.businessType = businessType;
    if (description) vendor.description = description;
    if (brandsRepresented) vendor.brandsRepresented = brandsRepresented;
    if (hospitalExperience) vendor.hospitalExperience = hospitalExperience;
    if (productCategories) {
      try { Object.assign(vendor, parseVendorProducts(productCategories, req.body.otherProducts)); }
      catch (err) { return errorResponse(res, err.message, 400); }
    }

    await vendor.save();
    return successResponse(res, 'Profile updated successfully.', vendor);
  } catch (err) {
    return errorResponse(res, 'Server error updating profile.', 500);
  }
};

// @desc    Get own vendor profile
// @route   GET /api/vendors/me
// @access  Vendor
const getMyProfile = async (req, res) => {
  try {
    const vendor = await VendorProfile.findOne({ userId: req.user._id }).populate(
      'userId',
      'name email status createdAt lastLogin'
    );

    if (!vendor) {
      return errorResponse(res, 'Vendor profile not found.', 404);
    }

    return successResponse(res, 'Profile fetched.', vendor);
  } catch (err) {
    return errorResponse(res, 'Server error fetching profile.', 500);
  }
};

module.exports = { getVendors, getVendorById, updateVendorStatus, updateVendorProfile, getMyProfile };
