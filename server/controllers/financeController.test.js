const { test } = require('node:test');
const assert = require('node:assert/strict');
const Vendor = require('../models/VendorProfile');
const AuditLog = require('../models/AuditLog');
const { reviewPayment, getPayment, listPayments } = require('./financeController');
const { updateVendorStatus, updateVendorProfile } = require('./vendorController');
const { getVendorDocument } = require('./vendorDocumentController');
const { isFinanceVerified, PAYMENT_FIELDS } = require('../utils/paymentReview');
const id = '507f1f77bcf86cd799439011';
const financeId = '507f1f77bcf86cd799439012';
const response = () => ({ code: 200, status(code) { this.code = code; return this; }, json(body) { this.body = body; return this; } });
const request = (body = {}) => ({ params: { id }, body: { verified: true, reviewVersion: 0, ...body }, user: { _id: financeId, role: 'FINANCE', name: 'Finance User', email: 'finance@example.com' } });
const fixture = () => Vendor.hydrate({ _id: id, __v: 0, userId: financeId, companyName: 'Test Supplies', approvalStatus: 'PENDING', payment: { method: 'ESEWA', amount: 5000, status: 'PENDING', screenshot: { name: 'payment.pdf', contentType: 'application/pdf', size: 20 } } });
const mockVendor = (t, vendor) => {
  t.mock.method(Vendor, 'findById', () => ({ select(fields) { assert.equal(fields, PAYMENT_FIELDS); return Promise.resolve(vendor); } }));
  return t.mock.method(vendor, 'save', async () => vendor);
};

test('finance stores independent verification, reviewer, timestamp and optional remark without approving vendor', async (t) => {
  const vendor = fixture(); mockVendor(t, vendor);
  const audit = t.mock.method(AuditLog, 'create', async () => ({}));
  const res = response();
  await reviewPayment(request({ remark: '  Matched bank entry  ' }), res);
  assert.equal(res.code, 200);
  assert.equal(vendor.approvalStatus, 'PENDING');
  assert.ok(isFinanceVerified(vendor.payment));
  assert.equal(vendor.payment.reviewedBy.toString(), financeId);
  assert.equal(vendor.payment.reviewerName, 'Finance User');
  assert.equal(vendor.payment.remark, 'Matched bank entry');
  assert.ok(vendor.payment.reviewedAt instanceof Date);
  assert.equal(audit.mock.calls[0].arguments[0].action, 'PAYMENT_REVIEWED');
});

test('blank remarks are valid and finance can save pending verification', async (t) => {
  const vendor = fixture(); mockVendor(t, vendor);
  t.mock.method(AuditLog, 'create', async () => ({}));
  const res = response(); await reviewPayment(request({ verified: false }), res);
  assert.equal(res.code, 200); assert.equal(vendor.payment.remark, '');
  assert.equal(vendor.payment.status, 'PENDING'); assert.ok(!isFinanceVerified(vendor.payment));
});

test('only finance can save payment reviews; only admin can decide or edit vendor information', async (t) => {
  const find = t.mock.method(Vendor, 'findById', () => { throw new Error('Must not read vendor'); });
  for (const role of ['ADMIN', 'VENDOR']) {
    const req = request(); req.user.role = role;
    const res = response(); await reviewPayment(req, res); assert.equal(res.code, 403);
  }
  for (const handler of [updateVendorStatus, updateVendorProfile]) {
    const res = response(); await handler(request({ status: 'APPROVED', paymentReviewed: true, documentsReviewed: true }), res);
    assert.equal(res.code, 403);
  }
  for (const documentKey of ['companyRegistration', 'panCertificate', 'audit-0']) {
    const req = request(); req.params.documentKey = documentKey;
    const res = response(); await getVendorDocument(req, res); assert.equal(res.code, 403);
  }
  assert.equal(find.mock.callCount(), 0);
});

test('verified payment requires proof; decided applications and stale forms cannot be changed', async (t) => {
  const vendor = fixture(); const save = mockVendor(t, vendor);
  vendor.payment.screenshot.size = undefined;
  let res = response(); await reviewPayment(request(), res); assert.equal(res.code, 400);
  vendor.payment.screenshot.size = 20;
  for (const status of ['APPROVED', 'REJECTED']) {
    vendor.approvalStatus = status;
    res = response(); await reviewPayment(request(), res); assert.equal(res.code, 409);
  }
  vendor.approvalStatus = 'PENDING'; vendor.__v = 1;
  res = response(); await reviewPayment(request(), res); assert.equal(res.code, 409);
  assert.equal(save.mock.callCount(), 0);
});

test('malformed finance inputs and overlong remarks cannot be saved', async (t) => {
  const find = t.mock.method(Vendor, 'findById', () => { throw new Error('Must not read vendor'); });
  for (const body of [{ verified: 'true' }, { remark: {} }, { remark: 'a'.repeat(2001) }]) {
    const res = response(); await reviewPayment(request(body), res); assert.equal(res.code, 400);
  }
  const res = response(); await reviewPayment(request({ reviewVersion: undefined }), res); assert.equal(res.code, 409);
  assert.equal(find.mock.callCount(), 0);
});

test('concurrent admin decision returns conflict rather than overwriting payment', async (t) => {
  const vendor = fixture(); mockVendor(t, vendor);
  t.mock.method(vendor, 'save', async () => { const err = new Error('Conflict'); err.name = 'VersionError'; throw err; });
  const res = response(); await reviewPayment(request(), res); assert.equal(res.code, 409);
});

test('finance payment reads use a limited projection and search strings are treated literally', async (t) => {
  const vendor = fixture(); mockVendor(t, vendor);
  let res = response(); await getPayment(request(), res); assert.equal(res.code, 200);
  assert.ok(!PAYMENT_FIELDS.includes('documents'));
  assert.ok(!PAYMENT_FIELDS.includes('annualTurnover'));
  t.mock.method(Vendor, 'countDocuments', async () => 1);
  t.mock.method(Vendor, 'find', (filter) => {
    assert.equal(filter.companyName.$regex, 'Test\\.\\*');
    assert.equal(filter.approvalStatus, 'PENDING');
    return { select(fields) { assert.equal(fields, PAYMENT_FIELDS); return this; }, sort() { return this; }, skip() { return this; }, limit() { return [vendor]; } };
  });
  res = response(); await listPayments({ query: { status: 'PENDING', search: 'Test.*' } }, res);
  assert.equal(res.code, 200); assert.equal(res.body.pagination.total, 1);
});

test('finance projections never load payment binary data or company documents', () => {
  const query = Vendor.find().select(PAYMENT_FIELDS);
  query._applyPaths();
  const fields = query._fieldsForExec();
  assert.equal(fields.payment, undefined);
  assert.equal(fields['payment.screenshot'], undefined);
  assert.equal(fields['payment.screenshot.data'], undefined);
  assert.equal(fields['payment.screenshot.size'], 1);
  assert.equal(fields.documents, undefined);
  assert.equal(fields.__v, 1);
});
