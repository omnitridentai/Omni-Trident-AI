const mongoose = require('mongoose');

const AUDIT_ACTIONS = {
  PAYMENT_REVIEWED: 'PAYMENT_REVIEWED',
  FINANCE_USER_MANAGED: 'FINANCE_USER_MANAGED',
  VENDOR_REGISTERED: 'VENDOR_REGISTERED',
  VENDOR_APPROVED: 'VENDOR_APPROVED',
  VENDOR_REJECTED: 'VENDOR_REJECTED',
  VENDOR_SUSPENDED: 'VENDOR_SUSPENDED',
  VENDOR_ACTIVATED: 'VENDOR_ACTIVATED',
  VENDOR_DELETED: 'VENDOR_DELETED',
  TENDER_CREATED: 'TENDER_CREATED',
  TENDER_PUBLISHED: 'TENDER_PUBLISHED',
  TENDER_CLOSED: 'TENDER_CLOSED',
  TENDER_CANCELLED: 'TENDER_CANCELLED',
  TENDER_AWARDED: 'TENDER_AWARDED',
  BID_SUBMITTED: 'BID_SUBMITTED',
  BID_UPDATED: 'BID_UPDATED',
  USER_LOGIN: 'USER_LOGIN',
  USER_LOGOUT: 'USER_LOGOUT',
};

const auditLogSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    action: {
      type: String,
      enum: Object.values(AUDIT_ACTIONS),
      required: true,
    },
    entityType: {
      type: String,
      enum: ['User', 'VendorProfile', 'Tender', 'Bid', 'Award'],
    },
    entityId: {
      type: mongoose.Schema.Types.ObjectId,
    },
    description: {
      type: String,
      trim: true,
    },
    ipAddress: {
      type: String,
      trim: true,
    },
    timestamp: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: false }
);

// Index for efficient queries
auditLogSchema.index({ timestamp: -1 });
auditLogSchema.index({ userId: 1, timestamp: -1 });
auditLogSchema.index({ entityType: 1, entityId: 1 });

module.exports = mongoose.model('AuditLog', auditLogSchema);
module.exports.AUDIT_ACTIONS = AUDIT_ACTIONS;
