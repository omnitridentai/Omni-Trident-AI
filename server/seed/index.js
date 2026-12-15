const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });
const mongoose = require('mongoose');
const User = require('../models/User');
const VendorProfile = require('../models/VendorProfile');
const resetModels = [
  require('../models/Award'), require('../models/Bid'), require('../models/Tender'),
  VendorProfile,
];

async function runSeed() {
  try {
    if (!process.env.SEED_ADMIN_PASSWORD || !process.env.SEED_VENDOR_PASSWORD) {
      throw new Error('Set SEED_ADMIN_PASSWORD and SEED_VENDOR_PASSWORD before resetting the database.');
    }
    await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 15000 });
    const admin = await User.findOne({ role: 'ADMIN' }) || new User({ role: 'ADMIN' });
    admin.set({
      name: 'HAMS Admin', email: process.env.SEED_ADMIN_EMAIL || 'hamsadmin@gmail.com',
      password: process.env.SEED_ADMIN_PASSWORD, role: 'ADMIN', status: 'ACTIVE',
    });
    const vendor = new User({
      name: 'Ishan Ghimire', firstName: 'Ishan', middleLastName: 'Ghimire',
      email: process.env.SEED_VENDOR_EMAIL || 'ghimireishan664@gmail.com',
      password: process.env.SEED_VENDOR_PASSWORD, role: 'VENDOR', status: 'ACTIVE',
    });
    // Test placeholders; replace business details before real procurement.
    const profile = new VendorProfile({
      userId: vendor._id, companyName: 'Ishan Test Vendor', contactPerson: vendor.name,
      email: vendor.email, phone: '9800000000', registrationNumber: 'TEST-REG-001',
      panVatNumber: 'TEST-PAN-001', address: 'Kathmandu', city: 'Kathmandu',
      district: 'Kathmandu', province: 'Bagmati Province', businessType: 'Medical Supplies',
      yearsInBusiness: 0, productCategories: ['Surgical Supplies'],
      approvalStatus: 'APPROVED', approvedAt: new Date(), approvedBy: admin._id,
      emailVerifiedAt: new Date(),
    });
    await Promise.all([admin.validate(), vendor.validate(), profile.validate()]);
    // A failed transaction leaves the existing dataset intact.
    await mongoose.connection.transaction(async (session) => {
      for (const model of resetModels) await model.deleteMany({}, { session });
      await User.deleteMany({ role: 'VENDOR' }, { session });
      await require('../models/Notification').deleteMany({
        'relatedEntity.entityType': { $in: ['Tender', 'Bid', 'Award', 'VendorProfile'] },
      }, { session });
      await admin.save({ session });
      await vendor.save({ session });
      await profile.save({ session });
    });
    for (const account of [admin, vendor]) {
      const saved = await User.findById(account._id).select('+password');
      const password = account.role === 'ADMIN'
        ? process.env.SEED_ADMIN_PASSWORD : process.env.SEED_VENDOR_PASSWORD;
      if (!saved || !(await saved.comparePassword(password))) {
        throw new Error(`Credential verification failed for ${account.role}`);
      }
    }
    for (const model of resetModels) console.log(`${model.modelName}: ${await model.countDocuments()}`);
    console.log(`Admins: ${await User.countDocuments({ role: 'ADMIN' })}; vendors: ${await User.countDocuments({ role: 'VENDOR' })}`);
    console.log(`Admin: ${admin.email}; vendor: ${vendor.email} (APPROVED)`);
    console.log('Reset complete; both passwords verified. No tenders created.');
  } catch (err) {
    console.error('Database reset failed:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}
runSeed();
