const mongoose = require('mongoose');
const VendorProfile = require('../models/VendorProfile');
const { successResponse, errorResponse, paginatedResponse } = require('../utils/apiResponse');
const { createAuditLog } = require('../utils/auditLogger');
const { AUDIT_ACTIONS } = require('../models/AuditLog');
const { PAYMENT_FIELDS } = require('../utils/paymentReview');

const listPayments = async (req, res) => {
  try {
    const page = Math.max(1, Math.floor(Number(req.query.page) || 1));
    const limit = 15;
    const filter = { 'payment.method': { $exists: true } };
    if (req.query.status === 'PENDING') {
      filter.approvalStatus = 'PENDING';
      filter.$or = [{ 'payment.status': { $ne: 'VERIFIED' } }, { 'payment.reviewedByRole': { $ne: 'FINANCE' } }];
    } else if (req.query.status === 'VERIFIED') {
      filter['payment.status'] = 'VERIFIED';
      filter['payment.reviewedByRole'] = 'FINANCE';
    }
    if (req.query.search) filter.companyName = { $regex: String(req.query.search).slice(0, 150).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };
    const total = await VendorProfile.countDocuments(filter);
    const vendors = await VendorProfile.find(filter).select(PAYMENT_FIELDS).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit);
    return paginatedResponse(res, 'Payments fetched.', vendors, { total, page, pages: Math.ceil(total / limit), limit });
  } catch {
    return errorResponse(res, 'Could not load payments.', 500);
  }
};

const getPayment = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return errorResponse(res, 'Payment not found.', 404);
  try {
    const vendor = await VendorProfile.findById(req.params.id).select(PAYMENT_FIELDS);
    if (!vendor?.payment?.method) return errorResponse(res, 'Payment not found.', 404);
    return successResponse(res, 'Payment fetched.', vendor);
  } catch {
    return errorResponse(res, 'Could not load payment.', 500);
  }
};

const reviewPayment = async (req, res) => {
  if (req.user?.role !== 'FINANCE') return errorResponse(res, 'Only finance can review payments.', 403);
  if (!mongoose.isValidObjectId(req.params.id)) return errorResponse(res, 'Payment not found.', 404);
  const { verified, remark = '', reviewVersion } = req.body;
  if (!Number.isInteger(reviewVersion) || reviewVersion < 0) return errorResponse(res, 'Refresh the payment review before saving.', 409);
  if (typeof verified !== 'boolean' || typeof remark !== 'string' || remark.length > 2000) return errorResponse(res, 'Choose a verification status and keep the optional remark within 2,000 characters.', 400);
  try {
    const vendor = await VendorProfile.findById(req.params.id).select(PAYMENT_FIELDS);
    if (!vendor?.payment?.method) return errorResponse(res, 'Payment not found.', 404);
    if ((vendor.__v ?? 0) !== reviewVersion) return errorResponse(res, 'This registration changed during review. Refresh before saving again.', 409);
    if (!['PENDING', 'SUSPENDED'].includes(vendor.approvalStatus)) return errorResponse(res, 'Payment review is locked after the registration decision. Only pending or suspended registrations can be reviewed.', 409);
    if (verified && !vendor.payment.screenshot?.size) return errorResponse(res, 'Payment proof is required before verification.', 400);
    vendor.payment.status = verified ? 'VERIFIED' : 'PENDING';
    vendor.payment.remark = remark.trim();
    vendor.payment.reviewedAt = new Date();
    vendor.payment.reviewedBy = req.user._id;
    vendor.payment.reviewedByRole = 'FINANCE';
    vendor.payment.reviewerName = req.user.name;
    vendor.payment.reviewerEmail = req.user.email;
    // Optimistic concurrency prevents a stale payment review overwriting an admin decision.
    await vendor.save();
    await createAuditLog({ userId: req.user._id, action: AUDIT_ACTIONS.PAYMENT_REVIEWED, entityType: 'VendorProfile', entityId: vendor._id, description: `Finance ${req.user.email} marked payment ${verified ? 'verified' : 'awaiting verification'} for ${vendor.companyName}. Remark: ${vendor.payment.remark || '(none)'}`, ipAddress: req.ip });
    return successResponse(res, 'Finance payment review saved.', vendor);
  } catch (err) {
    if (err.name === 'VersionError') return errorResponse(res, 'This registration changed during review. Refresh before saving again.', 409);
    return errorResponse(res, 'Could not save payment review.', 500);
  }
};

module.exports = { listPayments, getPayment, reviewPayment };
