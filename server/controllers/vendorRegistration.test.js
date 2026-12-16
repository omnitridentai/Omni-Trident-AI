const { test } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const User = require('../models/User');
const Vendor = require('../models/VendorProfile');
const Verification = require('../models/EmailVerification');
const EmailJob = require('../models/EmailJob');
const Notification = require('../models/Notification');
const AuditLog = require('../models/AuditLog');
const mail = require('../utils/emailService');
const { vendorRegister } = require('./authController');
const { hashProof } = require('./emailVerificationController');

const response = () => ({ code: 200, status(code) { this.code = code; return this; }, json(body) { this.body = body; return this; } });
const pdf = { name: 'certificate.pdf', dataUrl: `data:application/pdf;base64,${Buffer.from('%PDF-1.4\nTest').toString('base64')}` };
const png = { name: 'payment.png', dataUrl: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aX1cAAAAASUVORK5CYII=' };
const body = () => ({
  firstName: 'Test', middleLastName: 'Vendor', email: 'Vendor@Example.com', password: 'TestPassword123!', phone: '9800000000', countryCode: '+977',
  companyName: 'Test Supplies', registrationNumber: 'REG123', panNumber: '123456789', vatNumber: '123456789', eximCode: '12345',
  yearsInBusiness: '1', companyRegistration: pdf, panCertificate: pdf, vatCertificate: pdf, eximCertificate: pdf,
  annualTurnover: ['2082/83', '2081/82', '2080/81'].map((year) => ({ year, turnover: '1', taxAudit: 'Yes', auditReport: pdf })),
  address: 'Test Road', city: 'Kathmandu', district: 'Kathmandu', province: 'Bagmati Province', businessType: 'Supplier', productCategories: ['PPE'],
  verificationToken: 'a'.repeat(64), paymentMethod: 'ESEWA', paymentScreenshot: png,
});
const setup = (t) => {
  const session = { withTransaction: async (fn) => fn(), endSession: async () => {} };
  t.mock.method(mongoose, 'startSession', async () => session);
  t.mock.method(User, 'findOne', async () => null);
  t.mock.method(User, 'find', async () => [{ _id: 'admin', email: 'admin@example.com' }]);
  t.mock.method(mail, 'flushEmailQueue', async () => {});
  t.mock.method(Notification, 'insertMany', async () => []);
  t.mock.method(AuditLog, 'create', async () => ({}));
  return session;
};

test('unverified email, invalid payment method, missing proof or non-PDF company documents cannot create an account', async (t) => {
  setup(t);
  const create = t.mock.method(User, 'create', async () => []);
  for (const fields of [{ verificationToken: '' }, { paymentMethod: 'FREE' }, { paymentScreenshot: null }, { companyRegistration: png }, { panCertificate: png }, { companyRegistration: null }, { productCategories: [] }, { password: 'short' }]) {
    const res = response();
    await vendorRegister({ body: { ...body(), ...fields } }, res);
    assert.equal(res.code, 400, JSON.stringify(fields));
  }
  assert.equal(create.mock.callCount(), 0);
});

test('expired, mismatched or already consumed verification cannot create an account', async (t) => {
  const session = setup(t);
  const create = t.mock.method(User, 'create', async () => []);
  t.mock.method(Verification, 'findOneAndDelete', async (filter, options) => {
    assert.equal(filter.email, 'vendor@example.com');
    assert.equal(filter.proofHash, hashProof(body().verificationToken));
    assert.ok(filter.expiresAt.$gt instanceof Date); assert.equal(options.session, session);
    return null;
  });
  const res = response();
  await vendorRegister({ body: body() }, res);
  assert.equal(res.code, 400); assert.equal(create.mock.callCount(), 0);
});

for (const proof of [png, pdf]) test(`registration saves ${proof.name} payment proof and queues emails in the same transaction`, async (t) => {
  const session = setup(t);
  t.mock.method(Verification, 'findOneAndDelete', async () => ({ verifiedAt: new Date() }));
  t.mock.method(User, 'create', async (docs, options) => { assert.equal(options.session, session); assert.equal(docs[0].email, 'vendor@example.com'); return [{ ...docs[0], _id: 'user' }]; });
  t.mock.method(Vendor, 'create', async (docs, options) => {
    assert.equal(options.session, session);
    const profile = docs[0]; assert.equal(profile.approvalStatus, 'PENDING'); assert.equal(profile.payment.amount, 5000); assert.equal(profile.payment.status, 'PENDING');
    assert.ok(Buffer.isBuffer(profile.payment.screenshot.data)); assert.equal(profile.payment.screenshot.contentType, proof === pdf ? 'application/pdf' : 'image/png');
    assert.ok(Buffer.isBuffer(profile.documents.companyRegistration.data));
    assert.equal(profile.eximCode, '');
    assert.equal(profile.documents.eximCertificate, undefined);
    return [{ ...profile, _id: 'profile' }];
  });
  const queue = t.mock.method(EmailJob, 'create', async (jobs, options) => { assert.equal(options.session, session); assert.equal(options.ordered, true, 'multiple email jobs must be written sequentially within a Mongo transaction'); return jobs; });
  const res = response();
  await vendorRegister({ body: { ...body(), amount: 1, paymentScreenshot: proof, eximCode: '', eximCertificate: null }, ip: '127.0.0.1' }, res);
  assert.equal(res.code, 201);
  assert.match(res.body.message, /Registration Application Submitted/);
  const jobs = queue.mock.calls[0].arguments[0];
  assert.ok(jobs.some((j) => j.to === 'vendor@example.com' && /wait/i.test(j.text)));
  assert.ok(jobs.some((j) => j.to === 'admin@example.com' && j.text.includes('/admin/vendors/profile')));
  assert.ok(!JSON.stringify(jobs).includes(body().password));
  assert.deepEqual(res.body.data, { userId: 'user' });
});
