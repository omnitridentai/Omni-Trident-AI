const mongoose = require('mongoose');

const BID_STATUS = {
  SUBMITTED: 'SUBMITTED',
  UNDER_REVIEW: 'UNDER_REVIEW',
  WINNING: 'WINNING',
  NOT_SELECTED: 'NOT_SELECTED',
  WITHDRAWN: 'WITHDRAWN',
};

const bidSchema = new mongoose.Schema(
  {
    tenderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Tender',
      required: true,
    },
    vendorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    unitPrice: {
      type: Number,
      required: [true, 'Unit price is required'],
      min: [0, 'Unit price cannot be negative'],
    },
    quantity: {
      type: Number,
      required: [true, 'Quantity is required'],
      min: [1, 'Quantity must be at least 1'],
    },
    subtotal: {
      type: Number,
      required: true,
      min: [0, 'Subtotal cannot be negative'],
    },
    vat: {
      type: Number,
      default: 0,
      min: [0, 'VAT cannot be negative'],
    },
    deliveryCharge: {
      type: Number,
      default: 0,
      min: [0, 'Delivery charge cannot be negative'],
    },
    totalAmount: {
      type: Number,
      required: [true, 'Total amount is required'],
      min: [0, 'Total amount cannot be negative'],
    },
    deliveryTime: {
      type: Number,
      required: [true, 'Delivery time is required'],
      min: [1, 'Delivery time must be at least 1 day'],
    },
    productBrand: {
      type: String,
      trim: true,
    },
    warranty: {
      type: String,
      trim: true,
      default: '',
    },
    paymentTerms: {
      type: String,
      trim: true,
    },
    validityPeriod: {
      type: Number,
      required: [true, 'Bid validity period is required'],
      min: [1, 'Validity period must be at least 1 day'],
    },
    remarks: {
      type: String,
      trim: true,
      default: '',
    },
    supportingDocument: {
      name: { type: String, default: '' },
      fileUrl: { type: String, default: '' },
    },
    status: {
      type: String,
      enum: Object.values(BID_STATUS),
      default: BID_STATUS.SUBMITTED,
    },
    submittedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

// Prevent duplicate bids (one active bid per vendor per tender)
bidSchema.index({ tenderId: 1, vendorId: 1 }, { unique: true });

module.exports = mongoose.model('Bid', bidSchema);
module.exports.BID_STATUS = BID_STATUS;
