const mongoose = require('mongoose');

const NOTIFICATION_TYPES = {
  ACCOUNT_APPROVED: 'ACCOUNT_APPROVED',
  ACCOUNT_REJECTED: 'ACCOUNT_REJECTED',
  NEW_TENDER: 'NEW_TENDER',
  TENDER_CLOSING_SOON: 'TENDER_CLOSING_SOON',
  BID_SUBMITTED: 'BID_SUBMITTED',
  TENDER_AWARDED: 'TENDER_AWARDED',
  TENDER_NOT_SELECTED: 'TENDER_NOT_SELECTED',
  NEW_VENDOR_REGISTRATION: 'NEW_VENDOR_REGISTRATION',
  NEW_BID_SUBMITTED: 'NEW_BID_SUBMITTED',
  TENDER_DEADLINE_APPROACHING: 'TENDER_DEADLINE_APPROACHING',
  GENERAL: 'GENERAL',
};

const notificationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    message: {
      type: String,
      required: true,
      trim: true,
    },
    type: {
      type: String,
      enum: Object.values(NOTIFICATION_TYPES),
      default: NOTIFICATION_TYPES.GENERAL,
    },
    isRead: {
      type: Boolean,
      default: false,
    },
    relatedEntity: {
      entityType: { type: String },
      entityId: { type: mongoose.Schema.Types.ObjectId },
    },
  },
  { timestamps: true }
);

// Index for efficient queries by user
notificationSchema.index({ userId: 1, isRead: 1, createdAt: -1 });

module.exports = mongoose.model('Notification', notificationSchema);
module.exports.NOTIFICATION_TYPES = NOTIFICATION_TYPES;
