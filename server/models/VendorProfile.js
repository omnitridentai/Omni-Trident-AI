const mongoose = require('mongoose');

const documentSchema = new mongoose.Schema({
  name: { type: String, default: '' },
  fileUrl: { type: String, default: '' },
  contentType: { type: String },
  size: { type: Number },
  data: { type: Buffer, select: false },
  uploadedAt: { type: Date, default: Date.now },
});

const vendorProfileSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    companyName: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true,
    },
    contactPerson: {
      type: String,
      required: [true, 'Contact person name is required'],
      trim: true,
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      trim: true,
    },
    alternatePhone: { type: String, trim: true, default: '' },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    registrationNumber: {
      type: String,
      required: [true, 'Company registration number is required'],
      trim: true,
    },
    panVatNumber: {
      type: String,
      required: [true, 'PAN/VAT number is required'],
      trim: true,
    },
    panNumber: { type: String, trim: true, default: '' },
    vatNumber: { type: String, trim: true, default: '' },
    eximCode: { type: String, trim: true, default: '' },
    annualTurnover: {
      type: [new mongoose.Schema({
        year: { type: String, required: true },
        turnover: { type: Number, required: true, min: 0 },
        taxAudit: { type: String, enum: ['Yes', 'No'], required: true },
        auditReport: { type: documentSchema, default: {} },
      })],
      default: [],
    },
    address: {
      type: String,
      required: [true, 'Address is required'],
      trim: true,
    },
    city: {
      type: String,
      required: [true, 'City is required'],
      trim: true,
    },
    district: {
      type: String,
      required: [true, 'District is required'],
      trim: true,
    },
    province: {
      type: String,
      required: [true, 'Province is required'],
      trim: true,
    },
    website: {
      type: String,
      trim: true,
      default: '',
    },
    businessType: {
      type: String,
      required: [true, 'Business type is required'],
      trim: true,
    },
    yearsInBusiness: {
      type: Number,
      required: [true, 'Years in business is required'],
      min: [0, 'Years in business cannot be negative'],
    },
    productCategories: {
      type: [String],
      required: [true, 'Product categories are required'],
      validate: {
        validator: (v) => v && v.length > 0,
        message: 'At least one product category is required',
      },
    },
    description: {
      type: String,
      trim: true,
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
    },
    otherProducts: { type: String, trim: true, maxlength: 500, default: '' },
    brandsRepresented: {
      type: String,
      trim: true,
    },
    hospitalExperience: {
      type: String,
      trim: true,
    },
    documents: {
      companyRegistration: { type: documentSchema, default: {} },
      panVatCertificate: { type: documentSchema, default: {} },
      panCertificate: { type: documentSchema, default: {} },
      vatCertificate: { type: documentSchema, default: {} },
      eximCertificate: { type: documentSchema, default: {} },
      taxClearance: { type: documentSchema, default: {} },
      others: { type: [documentSchema], default: [] },
    },
    uploadsDeletedAt: { type: Date },
    emailVerifiedAt: Date,
    payment: {
      method: { type: String, enum: ['ESEWA', 'CONNECT_IPS', 'BANKING'] },
      amount: { type: Number },
      currency: { type: String, default: 'NPR' },
      status: { type: String, enum: ['PENDING', 'VERIFIED', 'DECLINED'] },
      screenshot: { type: documentSchema, default: {} },
      submittedAt: Date,
      reviewedAt: Date,
      reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      reviewedByRole: { type: String, enum: ['ADMIN', 'FINANCE'] },
      reviewerName: { type: String, default: '' },
      reviewerEmail: { type: String, default: '' },
      remark: { type: String, maxlength: 2000, default: '' },
    },
    approvalStatus: {
      type: String,
      enum: ['PENDING', 'APPROVED', 'REJECTED', 'SUSPENDED'],
      default: 'PENDING',
    },
    rejectionReason: {
      type: String,
      trim: true,
      default: '',
    },
    approvedAt: {
      type: Date,
    },
    approvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  { timestamps: true, optimisticConcurrency: true }
);

module.exports = mongoose.model('VendorProfile', vendorProfileSchema);
