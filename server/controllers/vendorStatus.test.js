const { test } = require('node:test');
const assert = require('node:assert/strict');
const VendorProfile = require('../models/VendorProfile');
const Notification = require('../models/Notification');
const AuditLog = require('../models/AuditLog');
const { updateVendorStatus } = require('./vendorController');
const mongoose = require('mongoose');
const EmailJob = require('../models/EmailJob');
const emailService = require('../utils/emailService');

const id = '507f1f77bcf86cd799439011';
const adminId = '507f1f77bcf86cd799439012';
const response = () => ({ statusCode: 200, status(code) { this.statusCode = code; return this; }, json(body) { this.body = body; return this; } });
const request = (status, rejectionReason = '') => ({ params: { id }, body: { status, rejectionReason }, user: { _id: adminId, email: 'admin@example.com' } });

const fixture = () => VendorProfile.hydrate({
  _id: id, userId: adminId, companyName: 'Test Vendor', approvalStatus: 'PENDING', panNumber: '123456789',
  documents: Object.fromEntries(['panCertificate', 'vatCertificate', 'eximCertificate', 'companyRegistration', 'panVatCertificate', 'taxClearance'].map((key) => [key, { name: `${key}.pdf`, size: 20, fileUrl: '/legacy-file', data: Buffer.from('file contents') }])),
  annualTurnover: [{ year: '2082/83', turnover: 1.25, taxAudit: 'Yes', auditReport: { name: 'audit.pdf', size: 20, data: Buffer.from('report contents') } }],
});

test('rejection saves file removal and status together, preserving company and financial details', async (t) => {
  const vendor = fixture();
  let changes;
  t.mock.method(VendorProfile, 'findById', async () => vendor);
  t.mock.method(vendor, 'save', async () => { changes = vendor.getChanges(); return vendor; });
  t.mock.method(Notification, 'create', async () => ({}));
  const audit = t.mock.method(AuditLog, 'create', async () => ({}));
  const res = response();
  await updateVendorStatus(request('REJECTED', 'Does not meet requirements'), res);
  assert.equal(res.statusCode, 200);
  assert.equal(changes.$set.approvalStatus, 'REJECTED');
  assert.deepEqual(changes.$set.documents, {});
  const row = changes.$set.annualTurnover[0];
  assert.equal(row.year, '2082/83');
  assert.equal(row.turnover, 1.25);
  assert.equal(row.taxAudit, 'Yes');
  assert.equal(row.auditReport.data, undefined);
  assert.equal(row.auditReport.size, undefined);
  assert.equal(row.auditReport.name, '');
  assert.ok(changes.$set.uploadsDeletedAt instanceof Date);
  assert.equal(vendor.panNumber, '123456789');
  assert.match(audit.mock.calls[0].arguments[0].description, /reports deleted/);
});

test('approval, suspension and pending status retain uploaded files', async (t) => {
  t.mock.method(Notification, 'create', async () => ({}));
  t.mock.method(AuditLog, 'create', async () => ({}));
  for (const status of ['APPROVED', 'SUSPENDED', 'PENDING']) {
    const vendor = fixture();
    t.mock.method(VendorProfile, 'findById', async () => vendor);
    t.mock.method(vendor, 'save', async () => vendor);
    const res = response();
    await updateVendorStatus(request(status), res);
    assert.equal(res.statusCode, 200);
    assert.ok(vendor.documents.panCertificate.data);
    assert.ok(vendor.annualTurnover[0].auditReport.data);
    assert.equal(vendor.uploadsDeletedAt, undefined);
  }
});

test('rejection without a reason and invalid status cannot delete files', async (t) => {
  const find = t.mock.method(VendorProfile, 'findById', async () => fixture());
  for (const status of ['REJECTED', 'INVALID']) {
    const res = response();
    await updateVendorStatus(request(status), res);
    assert.equal(res.statusCode, 400);
  }
  assert.equal(find.mock.callCount(), 0);
});

test('new payment registrations require explicit payment review before approval', async (t) => {
  const vendor = fixture();
  vendor.payment = { method: 'ESEWA', amount: 5000, status: 'PENDING', screenshot: { name: 'payment.png', size: 20 } };
  t.mock.method(VendorProfile, 'findById', async () => vendor);
  const save = t.mock.method(vendor, 'save', async () => vendor);
  let res = response();
  await updateVendorStatus(request('APPROVED'), res);
  assert.equal(res.statusCode, 400); assert.equal(save.mock.callCount(), 0);
  vendor.payment.screenshot.size = undefined;
  res = response();
  const req = request('APPROVED'); req.body.paymentReviewed = true;
  await updateVendorStatus(req, res);
  assert.equal(res.statusCode, 400); assert.equal(save.mock.callCount(), 0);
});

test('approval and decline save payment review with a decision email; original password is never emailed', async (t) => {
  const session = {};
  t.mock.method(mongoose.connection, 'transaction', async (fn) => fn(session));
  t.mock.method(Notification, 'create', async () => ({}));
  t.mock.method(AuditLog, 'create', async () => ({}));
  t.mock.method(emailService, 'flushEmailQueue', async () => {});
  const queue = t.mock.method(EmailJob, 'create', async (jobs, options) => { assert.equal(options.session, session); return jobs; });
  for (const status of ['APPROVED', 'REJECTED']) {
    const vendor = fixture(); vendor.email = 'vendor@example.com'; vendor.contactPerson = 'Test Vendor';
    vendor.payment = { method: 'ESEWA', amount: 5000, status: 'PENDING', screenshot: { name: 'payment.png', size: 20 } };
    t.mock.method(VendorProfile, 'findById', async () => vendor);
    t.mock.method(vendor, 'save', async (options) => { assert.equal(options.session, session); return vendor; });
    const req = request(status, 'Payment could not be confirmed'); req.body.paymentReviewed = true;
    const res = response();
    await updateVendorStatus(req, res);
    assert.equal(res.statusCode, 200);
    assert.equal(vendor.payment.status, status === 'APPROVED' ? 'VERIFIED' : 'DECLINED');
    assert.ok(vendor.payment.screenshot.size, 'payment evidence retained after rejection');
    const job = queue.mock.calls.at(-1).arguments[0][0];
    assert.equal(job.to, 'vendor@example.com');
    assert.match(job.text, status === 'APPROVED' ? /password you created during registration/ : /Payment could not be confirmed/);
    assert.ok(!job.text.includes('Admin@123'));
  }
});
