const { test } = require('node:test');
const assert = require('node:assert/strict');
const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Vendor = require('../models/VendorProfile');
const AuditLog = require('../models/AuditLog');
const { adminLogin } = require('./authController');
const { saveFinanceAccount, getFinanceAccount } = require('./financeAccountController');
const id = '507f1f77bcf86cd799439011';
const response = () => ({ code: 200, status(code) { this.code = code; return this; }, json(body) { this.body = body; return this; }, cookie() {} });

test('finance login uses staff authentication and returns the FINANCE role', async (t) => {
  const previousSecret = process.env.JWT_SECRET;
  process.env.JWT_SECRET = 'finance-role-test-secret';
  t.after(() => { if (previousSecret === undefined) delete process.env.JWT_SECRET; else process.env.JWT_SECRET = previousSecret; });
  const account = { _id: id, name: 'Finance User', email: 'finance@example.com', role: 'FINANCE', status: 'ACTIVE', comparePassword: async (password) => password === 'test-password', save: async () => {} };
  t.mock.method(User, 'findOne', (filter) => {
    assert.deepEqual(filter, { email: 'finance@example.com', role: { $in: ['ADMIN', 'FINANCE'] } });
    return { select: async () => account };
  });
  t.mock.method(AuditLog, 'create', async () => ({}));
  const res = response();
  await adminLogin({ body: { email: 'Finance@Example.com', password: 'test-password' } }, res);
  assert.equal(res.code, 200); assert.equal(res.body.data.user.role, 'FINANCE');
  assert.equal(jwt.verify(res.body.data.token, process.env.JWT_SECRET).id, id);
  account.status = 'INACTIVE';
  const denied = response(); await adminLogin({ body: { email: 'finance@example.com', password: 'test-password' } }, denied);
  assert.equal(denied.code, 403);
});

test('main admin creates and manages a finance-only account without returning its password', async (t) => {
  let account;
  t.mock.method(User, 'findOne', async (filter) => { assert.deepEqual(filter, { role: 'FINANCE' }); return account || null; });
  t.mock.method(User.prototype, 'save', async function () { account = this; return this; });
  t.mock.method(AuditLog, 'create', async () => ({}));
  const req = { user: { role: 'ADMIN', _id: id }, body: { name: ' Finance User ', email: 'Finance@Example.com', password: 'valid-password', role: 'ADMIN' } };
  let res = response(); await saveFinanceAccount(req, res);
  assert.equal(res.code, 201); assert.equal(account.role, 'FINANCE');
  assert.equal(account.email, 'finance@example.com');
  assert.ok(!JSON.stringify(res.body).includes('valid-password'));
  req.body.password = ''; req.body.status = 'INACTIVE';
  res = response(); await saveFinanceAccount(req, res);
  assert.equal(res.code, 200); assert.equal(account.status, 'INACTIVE');
  assert.equal(account.password, 'valid-password', 'blank password keeps existing password');
  res = response(); await getFinanceAccount({}, res);
  assert.ok(!JSON.stringify(res.body).includes('valid-password'));
});

test('finance account provisioning rejects non-admins and invalid passwords', async (t) => {
  const find = t.mock.method(User, 'findOne', async () => null);
  let res = response(); await saveFinanceAccount({ user: { role: 'FINANCE' }, body: {} }, res); assert.equal(res.code, 403);
  const body = { name: 'Finance', email: 'finance@example.com', password: 'short' };
  res = response(); await saveFinanceAccount({ user: { role: 'ADMIN' }, body }, res); assert.equal(res.code, 400);
  assert.equal(find.mock.callCount(), 0);
  body.password = '';
  res = response(); await saveFinanceAccount({ user: { role: 'ADMIN' }, body }, res); assert.equal(res.code, 400);
});

test('finance HTTP access is limited to payment review and own session', async (t) => {
  const previousSecret = process.env.JWT_SECRET;
  process.env.JWT_SECRET = 'finance-role-test-secret';
  t.after(() => { if (previousSecret === undefined) delete process.env.JWT_SECRET; else process.env.JWT_SECRET = previousSecret; });
  t.mock.method(User, 'findById', async () => ({ _id: id, name: 'Finance User', role: 'FINANCE', status: 'ACTIVE' }));
  const vendorRead = t.mock.method(Vendor, 'findById', () => { throw new Error('Company records must not be fetched'); });
  const app = express(); app.use(express.json());
  app.use('/api/vendors', require('../routes/vendorRoutes'));
  app.use('/api/tenders', require('../routes/tenderRoutes'));
  app.use('/api/bids', require('../routes/bidRoutes'));
  app.use('/api/awards', require('../routes/awardRoutes'));
  app.use('/api/auth', require('../routes/authRoutes'));
  const server = app.listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  t.after(() => new Promise((resolve) => server.close(resolve)));
  const base = `http://127.0.0.1:${server.address().port}/api`;
  const headers = { Authorization: `Bearer ${jwt.sign({ id }, process.env.JWT_SECRET)}`, 'Content-Type': 'application/json' };
  for (const [method, path] of [
    ['GET', '/vendors'], ['GET', `/vendors/${id}`], ['PUT', `/vendors/${id}`], ['DELETE', `/vendors/${id}`],
    ['PATCH', `/vendors/${id}/status`], ['GET', `/vendors/${id}/documents/companyRegistration`], ['GET', `/vendors/${id}/documents/audit-0`],
    ['GET', '/tenders'], ['GET', `/tenders/${id}`], ['POST', '/tenders'], ['GET', `/tenders/${id}/bids`],
    ['GET', `/tenders/${id}/award`], ['GET', `/bids/${id}`], ['GET', '/awards'], ['GET', '/auth/finance-account'], ['PUT', '/auth/finance-account'],
  ]) {
    const res = await fetch(`${base}${path}`, { method, headers });
    assert.equal(res.status, 403, `${method} ${path}`);
  }
  assert.equal(vendorRead.mock.callCount(), 0);
  const me = await fetch(`${base}/auth/me`, { headers }); assert.equal(me.status, 200);
  assert.equal((await me.json()).data.role, 'FINANCE');
});
