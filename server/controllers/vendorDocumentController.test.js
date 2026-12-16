const { test } = require('node:test');
const assert = require('node:assert/strict');
const VendorProfile = require('../models/VendorProfile');
const { getVendorDocument } = require('./vendorDocumentController');

const id = '507f1f77bcf86cd799439011';
const ownerId = '507f1f77bcf86cd799439012';
const response = () => ({ code: 200, headers: {}, status(code) { this.code = code; return this; }, json(body) { this.body = body; return this; }, set(key, value) { this.headers[key] = value; }, send(body) { this.body = body; return this; } });

test('certificate binary stays excluded in ordinary vendor queries', () => {
  const query = VendorProfile.findOne();
  query._applyPaths();
  const fields = query._fieldsForExec();
  assert.equal(fields['documents.companyRegistration.data'], 0);
  assert.equal(fields['documents.panCertificate.data'], 0);
  assert.equal(fields['annualTurnover.auditReport.data'], 0);
  assert.equal(fields['payment.screenshot.data'], 0);
});

test('only admins and the owning vendor can retrieve stored certificates and reports', async (t) => {
  const binary = Buffer.from('%PDF-1.4');
  let reads = 0;
  t.mock.method(VendorProfile, 'findById', () => ({ select(fields) {
    reads++;
    if (fields === 'userId') return Promise.resolve({ userId: ownerId });
    const projected = fields.replace(/\+/g, '').split(' ');
    assert.ok(!projected.some((key) => projected.some((other) => other !== key && other.startsWith(`${key}.`))), 'no MongoDB parent/child projection collision');
    return Promise.resolve({ documents: { companyRegistration: { data: binary, name: 'registration.pdf', contentType: 'application/pdf' }, panCertificate: { data: binary, name: 'pan.pdf', contentType: 'application/pdf' } }, annualTurnover: [{ auditReport: { data: binary, name: 'audit.pdf', contentType: 'application/pdf' } }], payment: { screenshot: { data: binary, name: 'payment.png', contentType: 'image/png' } } });
  } }));
  const denied = response();
  await getVendorDocument({ params: { id, documentKey: 'panCertificate' }, user: { role: 'VENDOR', _id: id } }, denied);
  assert.equal(denied.code, 403);
  assert.equal(reads, 1, 'does not fetch binary contents for a different vendor');
  for (const [role, userId, documentKey] of [['FINANCE', id, 'payment-screenshot'], ['VENDOR', ownerId, 'companyRegistration'], ['ADMIN', id, 'companyRegistration'], ['VENDOR', ownerId, 'panCertificate'], ['ADMIN', id, 'audit-0'], ['ADMIN', id, 'payment-screenshot'], ['VENDOR', ownerId, 'payment-screenshot']]) {
    const res = response();
    await getVendorDocument({ params: { id, documentKey }, user: { role, _id: userId } }, res);
    assert.equal(res.code, 200);
    assert.equal(res.body, binary);
    assert.equal(res.headers['Cache-Control'], 'private, no-store');
  }
  const res = response();
  await getVendorDocument({ params: { id, documentKey: '../../password' }, user: { role: 'ADMIN', _id: id } }, res);
  assert.equal(res.code, 404);
});
