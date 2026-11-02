const mongoose = require('mongoose');

const TENDER_STATUS = {
  DRAFT: 'DRAFT',
  PUBLISHED: 'PUBLISHED',
  OPEN: 'OPEN',
  CLOSED: 'CLOSED',
  UNDER_REVIEW: 'UNDER_REVIEW',
  AWARDED: 'AWARDED',
  CANCELLED: 'CANCELLED',
};

const tenderSchema = new mongoose.Schema(
  {
    referenceNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    title: {
      type: String,
      required: [true, 'Tender title is required'],
      trim: true,
    },
    productName: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
    },
    category: {
      type: String,
      required: [true, 'Product category is required'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Product description is required'],
      trim: true,
    },
    quantity: {
      type: Number,
      required: [true, 'Quantity is required'],
      min: [1, 'Quantity must be at least 1'],
    },
    unit: {
      type: String,
      required: [true, 'Unit is required'],
      trim: true,
    },
    specifications: {
      type: String,
      trim: true,
    },
    brandPreference: {
      type: String,
      trim: true,
      default: '',
    },
    deliveryLocation: {
      type: String,
      required: [true, 'Delivery location is required'],
      trim: true,
    },
    deliveryDeadline: {
      type: Date,
      required: [true, 'Delivery deadline is required'],
    },
    additionalRequirements: {
      type: String,
      trim: true,
      default: '',
    },
    termsAndConditions: {
      type: String,
      trim: true,
      default: '',
    },
    referenceRate: {
      type: Number,
      min: [0, 'Reference rate cannot be negative'],
    },
    currency: {
      type: String,
      default: 'NPR',
      trim: true,
    },
    taxIncluded: {
      type: Boolean,
      default: false,
    },
    deliveryChargesIncluded: {
      type: Boolean,
      default: false,
    },
    status: {
      type: String,
      enum: Object.values(TENDER_STATUS),
      default: TENDER_STATUS.DRAFT,
    },
    publishedAt: {
      type: Date,
    },
    biddingStartDate: {
      type: Date,
    },
    biddingEndDate: {
      type: Date,
      required: [true, 'Bidding end date is required'],
    },
    closedAt: {
      type: Date,
    },
    closedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  { timestamps: true }
);

// Auto-generate reference number
tenderSchema.statics.generateReferenceNumber = async function () {
  const year = new Date().getFullYear();
  const count = await this.countDocuments({
    referenceNumber: new RegExp(`^HAMS/${year}/TP-`),
  });
  const seq = String(count + 1).padStart(3, '0');
  return `HAMS/${year}/TP-${seq}`;
};

module.exports = mongoose.model('Tender', tenderSchema);
module.exports.TENDER_STATUS = TENDER_STATUS;
