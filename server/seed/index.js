const dotenv = require('dotenv');
dotenv.config({ path: '../.env' });

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const VendorProfile = require('../models/VendorProfile');
const Tender = require('../models/Tender');
const { TENDER_STATUS } = require('../models/Tender');

const connectDB = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('✅ Connected to MongoDB for seeding...');
};

const clearCollections = async () => {
  await User.deleteMany({});
  await VendorProfile.deleteMany({});
  await Tender.deleteMany({});
  console.log('🗑️  Cleared existing data');
};

const seedAdmin = async () => {
  const admin = await User.create({
    name: 'HAMS Admin',
    email: 'admin@hams.com.np',
    password: 'Admin@123',
    role: 'ADMIN',
    status: 'ACTIVE',
  });
  console.log(`✅ Admin created: ${admin.email}`);
  return admin;
};

const seedVendors = async () => {
  const vendorData = [
    {
      name: 'Ramesh Sharma',
      email: 'abc.medical@gmail.com',
      companyName: 'ABC Medical Suppliers',
      registrationNumber: 'REG-2019-001',
      panVatNumber: 'PAN-123456789',
      phone: '9801234567',
      address: 'Newroad, Kathmandu',
      city: 'Kathmandu',
      district: 'Kathmandu',
      province: 'Bagmati Province',
      businessType: 'Medical Equipment Distributor',
      yearsInBusiness: 7,
      productCategories: ['Surgical Supplies', 'PPE', 'Disposables'],
      description: 'Leading supplier of surgical and medical disposable products in Nepal.',
      brandsRepresented: 'Ansell, 3M, Cardinal Health',
      hospitalExperience: '7+ years supplying to major hospitals across Kathmandu Valley.',
      approvalStatus: 'APPROVED',
    },
    {
      name: 'Sunita Thapa',
      email: 'xyz.suppliers@gmail.com',
      companyName: 'XYZ Medical Suppliers Pvt. Ltd.',
      registrationNumber: 'REG-2018-045',
      panVatNumber: 'PAN-987654321',
      phone: '9807654321',
      address: 'Pulchowk, Lalitpur',
      city: 'Lalitpur',
      district: 'Lalitpur',
      province: 'Bagmati Province',
      businessType: 'Medical Supply Wholesaler',
      yearsInBusiness: 9,
      productCategories: ['Surgical Supplies', 'IV Consumables', 'Pharmaceuticals'],
      description: 'Comprehensive medical supply solutions for hospitals and clinics.',
      brandsRepresented: 'BD, Baxter, Medline',
      hospitalExperience: '9 years serving hospitals in Province 3 and Province 4.',
      approvalStatus: 'APPROVED',
    },
    {
      name: 'Binod Karki',
      email: 'health.nepal@gmail.com',
      companyName: 'Health Nepal Enterprises',
      registrationNumber: 'REG-2020-088',
      panVatNumber: 'PAN-456789123',
      phone: '9812345678',
      address: 'Chabahil, Kathmandu',
      city: 'Kathmandu',
      district: 'Kathmandu',
      province: 'Bagmati Province',
      businessType: 'Hospital Supplies Trader',
      yearsInBusiness: 5,
      productCategories: ['PPE', 'Wound Care', 'Disposables'],
      description: 'Reliable supplier of PPE and wound care products.',
      brandsRepresented: 'Molnlycke, Smith & Nephew',
      hospitalExperience: '5 years of hospital supply experience.',
      approvalStatus: 'APPROVED',
    },
    {
      name: 'Pratima Rai',
      email: 'nepalmed@gmail.com',
      companyName: 'Nepal Medical Traders',
      registrationNumber: 'REG-2022-112',
      panVatNumber: 'PAN-321654987',
      phone: '9823456789',
      address: 'Putalisadak, Kathmandu',
      city: 'Kathmandu',
      district: 'Kathmandu',
      province: 'Bagmati Province',
      businessType: 'Medical Supplies Importer',
      yearsInBusiness: 3,
      productCategories: ['Surgical Supplies', 'Diagnostic Equipment'],
      description: 'Importer and distributor of quality medical supplies.',
      brandsRepresented: 'Johnson & Johnson, Allegiance',
      hospitalExperience: '3 years supplying to government hospitals.',
      approvalStatus: 'PENDING',
    },
  ];

  const vendors = [];
  for (const v of vendorData) {
    const user = await User.create({
      name: v.name,
      email: v.email,
      password: 'Vendor@123',
      role: 'VENDOR',
      status: 'ACTIVE',
    });

    const profile = await VendorProfile.create({
      userId: user._id,
      companyName: v.companyName,
      contactPerson: v.name,
      phone: v.phone,
      email: v.email,
      registrationNumber: v.registrationNumber,
      panVatNumber: v.panVatNumber,
      address: v.address,
      city: v.city,
      district: v.district,
      province: v.province,
      businessType: v.businessType,
      yearsInBusiness: v.yearsInBusiness,
      productCategories: v.productCategories,
      description: v.description,
      brandsRepresented: v.brandsRepresented,
      hospitalExperience: v.hospitalExperience,
      approvalStatus: v.approvalStatus,
      ...(v.approvalStatus === 'APPROVED' ? { approvedAt: new Date() } : {}),
    });

    vendors.push({ user, profile });
    console.log(`✅ Vendor created: ${v.companyName} (${v.approvalStatus})`);
  }

  return vendors;
};

const seedTenders = async (adminId) => {
  const now = new Date();
  const tenderData = [
    {
      title: 'Supply of Surgical Gloves',
      productName: 'Surgical Gloves',
      category: 'Surgical Supplies',
      description: 'Sterile latex surgical gloves for use in operating theatre procedures. Must be powder-free.',
      quantity: 10000,
      unit: 'Box',
      specifications: 'Size: 6.5, 7.0, 7.5, 8.0. Sterile, powder-free latex. CE marked. ISO 13485 certified manufacturer.',
      deliveryLocation: 'HAMS Hospital, Dhumbarahi, Kathmandu',
      deliveryDeadline: new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000),
      termsAndConditions: 'Delivery in batches as required. Quality inspection before acceptance.',
      currency: 'NPR',
      taxIncluded: false,
      deliveryChargesIncluded: false,
      biddingEndDate: new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000),
      status: TENDER_STATUS.OPEN,
      publishedAt: now,
    },
    {
      title: 'Procurement of Disposable Syringes',
      productName: 'Disposable Syringes',
      category: 'IV Consumables',
      description: 'Sterile, single-use disposable syringes for injection and blood collection.',
      quantity: 50000,
      unit: 'Pieces',
      specifications: '2ml, 5ml, 10ml sizes. Luer Lock tip. ISO 7886 certified. Individually packed.',
      deliveryLocation: 'HAMS Hospital, Dhumbarahi, Kathmandu',
      deliveryDeadline: new Date(now.getTime() + 45 * 24 * 60 * 60 * 1000),
      termsAndConditions: 'Must have minimum 18 months shelf life remaining. Provide certificate of conformance.',
      currency: 'NPR',
      taxIncluded: false,
      deliveryChargesIncluded: false,
      biddingEndDate: new Date(now.getTime() + 10 * 24 * 60 * 60 * 1000),
      status: TENDER_STATUS.OPEN,
      publishedAt: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000),
    },
    {
      title: 'Supply of IV Sets',
      productName: 'IV Administration Sets',
      category: 'IV Consumables',
      description: 'Standard IV administration sets with drip chamber, roller clamp, and luer lock connector.',
      quantity: 20000,
      unit: 'Pieces',
      specifications: 'Standard bore IV set. 15 drops/ml. DEHP-free. Sterile, single-use.',
      deliveryLocation: 'HAMS Hospital, Dhumbarahi, Kathmandu',
      deliveryDeadline: new Date(now.getTime() + 25 * 24 * 60 * 60 * 1000),
      termsAndConditions: 'All products must comply with Nepal Drug Authority requirements.',
      currency: 'NPR',
      taxIncluded: true,
      deliveryChargesIncluded: false,
      biddingEndDate: new Date(now.getTime() + 5 * 24 * 60 * 60 * 1000),
      status: TENDER_STATUS.OPEN,
      publishedAt: new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000),
    },
    {
      title: 'Supply of N95 Face Masks',
      productName: 'N95 Respirator Masks',
      category: 'PPE',
      description: 'NIOSH-approved N95 particulate respirator masks for healthcare worker protection.',
      quantity: 5000,
      unit: 'Pieces',
      specifications: 'NIOSH N95 approved. Cup style. Adjustable nose piece. Fluid resistant.',
      deliveryLocation: 'HAMS Hospital, Dhumbarahi, Kathmandu',
      deliveryDeadline: new Date(now.getTime() + 20 * 24 * 60 * 60 * 1000),
      termsAndConditions: 'Must provide NIOSH approval certificate. Minimum 2-year shelf life.',
      currency: 'NPR',
      taxIncluded: false,
      deliveryChargesIncluded: true,
      biddingEndDate: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000), // Already closed
      status: TENDER_STATUS.CLOSED,
      publishedAt: new Date(now.getTime() - 12 * 24 * 60 * 60 * 1000),
    },
    {
      title: 'Procurement of Surgical Gowns',
      productName: 'Disposable Surgical Gowns',
      category: 'Surgical Supplies',
      description: 'Sterile, reinforced disposable surgical gowns for surgical team use.',
      quantity: 2000,
      unit: 'Pieces',
      specifications: 'AAMI Level 3 or higher. Knit cuffs. Sizes: S, M, L, XL. Individually packaged.',
      deliveryLocation: 'HAMS Hospital, Dhumbarahi, Kathmandu',
      deliveryDeadline: new Date(now.getTime() + 35 * 24 * 60 * 60 * 1000),
      termsAndConditions: 'Sterility assurance level SAL 10^-6. Storage and handling instructions must be provided.',
      currency: 'NPR',
      taxIncluded: false,
      deliveryChargesIncluded: false,
      biddingEndDate: new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000),
      status: TENDER_STATUS.DRAFT,
    },
  ];

  for (const t of tenderData) {
    const refNum = await Tender.generateReferenceNumber();
    await Tender.create({
      ...t,
      referenceNumber: refNum,
      createdBy: adminId,
    });
    console.log(`✅ Tender created: ${refNum} - ${t.title} (${t.status})`);
  }
};

const runSeed = async () => {
  try {
    await connectDB();
    await clearCollections();

    const admin = await seedAdmin();
    await seedVendors();
    await seedTenders(admin._id);

    console.log('\n🎉 Database seeded successfully!');
    console.log('━'.repeat(50));
    console.log('Admin Login:');
    console.log('  Email:    admin@hams.com.np');
    console.log('  Password: Admin@123');
    console.log('\nVendor Login (Approved):');
    console.log('  Email:    abc.medical@gmail.com');
    console.log('  Password: Vendor@123');
    console.log('\n⚠️  IMPORTANT: Change credentials before production use!');
    console.log('━'.repeat(50));

    process.exit(0);
  } catch (err) {
    console.error('❌ Seeding failed:', err.message);
    console.error(err);
    process.exit(1);
  }
};

runSeed();
