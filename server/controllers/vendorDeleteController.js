const mongoose = require('mongoose');
const VendorProfile = require('../models/VendorProfile');
const User = require('../models/User');
const Bid = require('../models/Bid');
const Award = require('../models/Award');
const Notification = require('../models/Notification');
const EmailJob = require('../models/EmailJob');
const AuditLog = require('../models/AuditLog');
const { successResponse, errorResponse } = require('../utils/apiResponse');

const fail = (message, statusCode) => { throw Object.assign(new Error(message), { statusCode }); };
const deleteVendor = async (req, res) => {
  if (req.user?.role !== 'ADMIN') return errorResponse(res, 'Admin access required.', 403);
  if (!mongoose.isValidObjectId(req.params.id)) return errorResponse(res, 'Vendor not found.', 404);
  try {
    await mongoose.connection.transaction(async (session) => {
      const vendor = await VendorProfile.findById(req.params.id).session(session);
      if (!vendor) fail('Vendor not found.', 404);
      if (vendor.approvalStatus !== 'SUSPENDED') fail('Only suspended vendors can be deleted.', 409);
      if (req.body.confirmationCompanyName !== vendor.companyName) fail('Type the exact company name to confirm deletion.', 400);
      // Keep procurement history intact instead of leaving bids or awards orphaned.
      if (await Bid.exists({ vendorId: vendor.userId }).session(session)) fail('This vendor has bid history and cannot be deleted. Keep the account suspended.', 409);
      if (await Award.exists({ vendorId: vendor.userId }).session(session)) fail('This vendor has award history and cannot be deleted. Keep the account suspended.', 409);
      const account = await User.findOne({ _id: vendor.userId, role: 'VENDOR' }).session(session);
      if (!account) fail('Vendor account could not be verified. Deletion stopped.', 409);
      await AuditLog.create([{ userId: req.user._id, action: 'VENDOR_DELETED', entityType: 'VendorProfile', entityId: vendor._id, description: `Admin deleted suspended vendor ${vendor.companyName}. Account, uploaded documents and payment screenshot removed.`, ipAddress: req.ip }], { session });
      const removed = await VendorProfile.deleteOne({ _id: vendor._id, approvalStatus: 'SUSPENDED', __v: vendor.__v }, { session });
      if (removed.deletedCount !== 1) fail('Vendor changed during review. Refresh and try again.', 409);
      await User.deleteOne({ _id: account._id, role: 'VENDOR' }, { session });
      await Notification.deleteMany({ $or: [{ userId: account._id }, { 'relatedEntity.entityId': { $in: [account._id, vendor._id] } }] }, { session });
      await EmailJob.deleteMany({ to: account.email }, { session });
    });
    return successResponse(res, 'Suspended vendor and uploaded files deleted.');
  } catch (err) {
    return errorResponse(res, err.statusCode ? err.message : 'Could not delete vendor. Please try again.', err.statusCode || 500);
  }
};
module.exports = { deleteVendor };
