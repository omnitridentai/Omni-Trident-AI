const { test } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const Vendor = require('../models/VendorProfile');
const User = require('../models/User');
const Bid = require('../models/Bid');
const Award = require('../models/Award');
const Notification = require('../models/Notification');
const EmailJob = require('../models/EmailJob');
const AuditLog = require('../models/AuditLog');
const { deleteVendor } = require('./vendorDeleteController');

const id = '507f1f77bcf86cd799439011';
const userId = '507f1f77bcf86cd799439012';
const response = () => ({ code: 200, status(code) { this.code = code; return this; }, json(body) { this.body = body; return this; } });
const request = () => ({ params: { id }, body: { confirmationCompanyName: 'Test Vendor' }, user: { _id: id, role: 'ADMIN' } });
const fixture = (t, status = 'SUSPENDED') => {
  const session = {};
  t.mock.method(mongoose.connection, 'transaction', async (fn) => fn(session));
  const query = (value) => ({ session: async (used) => { assert.equal(used, session); return value; } });
  t.mock.method(Vendor, 'findById', () => query({ _id: id, userId, companyName: 'Test Vendor', approvalStatus: status, __v: 3 }));
  t.mock.method(Bid, 'exists', () => query(null));
  t.mock.method(Award, 'exists', () => query(null));
  t.mock.method(User, 'findOne', () => query({ _id: userId, role: 'VENDOR', email: 'vendor@example.com' }));
  const remove = t.mock.method(Vendor, 'deleteOne', async (filter, options) => { assert.equal(filter.approvalStatus, 'SUSPENDED'); assert.equal(filter.__v, 3); assert.equal(options.session, session); return { deletedCount: 1 }; });
  const account = t.mock.method(User, 'deleteOne', async (filter, options) => { assert.equal(filter.role, 'VENDOR'); assert.equal(options.session, session); return { deletedCount: 1 }; });
  t.mock.method(Notification, 'deleteMany', async () => ({}));
  t.mock.method(EmailJob, 'deleteMany', async () => ({}));
  const audit = t.mock.method(AuditLog, 'create', async (docs, options) => { assert.equal(options.session, session); return docs; });
  return { query, remove, account, audit };
};

test('only admins can delete, and an exact company-name confirmation is required', async (t) => {
  const { remove } = fixture(t);
  const req = request(); req.user.role = 'VENDOR';
  let res = response(); await deleteVendor(req, res); assert.equal(res.code, 403);
  req.user.role = 'ADMIN'; req.body.confirmationCompanyName = 'Wrong company';
  res = response(); await deleteVendor(req, res); assert.equal(res.code, 400);
  assert.equal(remove.mock.callCount(), 0);
});

test('active, pending, approved and rejected profiles cannot be deleted', async (t) => {
  for (const status of ['ACTIVE', 'PENDING', 'APPROVED', 'REJECTED']) {
    const { remove } = fixture(t, status);
    const res = response(); await deleteVendor(request(), res);
    assert.equal(res.code, 409); assert.equal(remove.mock.callCount(), 0);
  }
});

test('bid or award history blocks deletion before accounts or uploads are removed', async (t) => {
  const { query, remove, account } = fixture(t);
  t.mock.method(Bid, 'exists', () => query({ _id: id }));
  let res = response(); await deleteVendor(request(), res); assert.equal(res.code, 409);
  t.mock.method(Bid, 'exists', () => query(null));
  t.mock.method(Award, 'exists', () => query({ _id: id }));
  res = response(); await deleteVendor(request(), res); assert.equal(res.code, 409);
  assert.equal(remove.mock.callCount(), 0); assert.equal(account.mock.callCount(), 0);
});

test('suspended vendor without procurement history is deleted atomically with an audit record', async (t) => {
  const { remove, account, audit } = fixture(t);
  const res = response(); await deleteVendor(request(), res);
  assert.equal(res.code, 200); assert.equal(remove.mock.callCount(), 1); assert.equal(account.mock.callCount(), 1);
  assert.equal(audit.mock.calls[0].arguments[0][0].action, 'VENDOR_DELETED');
});

test('a changed profile aborts deletion before the login account is removed', async (t) => {
  const { account } = fixture(t);
  t.mock.method(Vendor, 'deleteOne', async () => ({ deletedCount: 0 }));
  const res = response(); await deleteVendor(request(), res);
  assert.equal(res.code, 409); assert.equal(account.mock.callCount(), 0);
});
