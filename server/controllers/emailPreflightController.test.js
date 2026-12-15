const { test } = require('node:test');
const assert = require('node:assert/strict');
const jwt = require('jsonwebtoken');
const express = require('express');
const User = require('../models/User');
const mail = require('../utils/emailService');
const routes = require('../routes/authRoutes');
const { previewOnly, emailPreflight } = require('./emailPreflightController');

const response = () => ({ code: 200, status(code) { this.code = code; return this; }, json(body) { this.body = body; return this; } });
function env(t, key, value) {
  const old = process.env[key]; process.env[key] = value;
  t.after(() => { if (old === undefined) delete process.env[key]; else process.env[key] = old; });
}

test('production and unconfigured environments cannot access SMTP preflight', (t) => {
  for (const value of ['production', 'development', '']) {
    env(t, 'VERCEL_ENV', value);
    const res = response();
    previewOnly({}, res, () => assert.fail('Must not reach SMTP checks'));
    assert.equal(res.code, 404);
  }
});

test('authentication-only check sends nothing and never returns provider secrets', async (t) => {
  const verify = t.mock.method(mail, 'verifyEmailConfiguration', async () => {});
  const send = t.mock.method(mail, 'sendEmail', async () => assert.fail('Must not send'));
  const res = response(); await emailPreflight({ body: {} }, res);
  assert.equal(res.code, 200); assert.equal(res.body.data.authenticated, true);
  assert.equal(res.body.data.testAccepted, false);
  assert.equal(verify.mock.callCount(), 1); assert.equal(send.mock.callCount(), 0);
  assert.equal(res.body.data.SMTP_PASS, undefined);
});

test('delivery check uses only the configured recipient after successful authentication', async (t) => {
  env(t, 'EMAIL_TEST_RECIPIENT', 'vendor@example.com');
  let verified = false;
  t.mock.method(mail, 'verifyEmailConfiguration', async () => { verified = true; });
  const send = t.mock.method(mail, 'sendEmail', async (message) => {
    assert.equal(verified, true); assert.equal(message.to, 'vendor@example.com');
    return { accepted: ['vendor@example.com'] };
  });
  const res = response(); await emailPreflight({ body: { sendTest: true, to: 'ignored@example.com' } }, res);
  assert.equal(res.code, 200); assert.equal(res.body.data.testAccepted, true);
  assert.equal(send.mock.callCount(), 1);
});

test('missing recipient or invalid sendTest blocks delivery', async (t) => {
  env(t, 'EMAIL_TEST_RECIPIENT', '');
  const verify = t.mock.method(mail, 'verifyEmailConfiguration', async () => assert.fail('Must not connect'));
  for (const body of [{ sendTest: true }, { sendTest: 'true' }]) {
    const res = response(); await emailPreflight({ body }, res);
    assert.equal(res.code, 400);
  }
  assert.equal(verify.mock.callCount(), 0);
});

test('failed SMTP auth prevents delivery and returns only a safe error code', async (t) => {
  env(t, 'EMAIL_TEST_RECIPIENT', 'vendor@example.com');
  t.mock.method(mail, 'verifyEmailConfiguration', async () => { throw Object.assign(new Error('secret server response'), { code: 'EAUTH' }); });
  const send = t.mock.method(mail, 'sendEmail', async () => assert.fail('Must not send'));
  const res = response(); await emailPreflight({ body: { sendTest: true } }, res);
  assert.equal(res.code, 502); assert.match(res.body.message, /EAUTH/);
  assert.ok(!JSON.stringify(res.body).includes('secret server response'));
  assert.equal(send.mock.callCount(), 0);
});

test('Preview route rejects anonymous users and vendors before SMTP access', async (t) => {
  env(t, 'VERCEL_ENV', 'preview'); env(t, 'JWT_SECRET', 'test-only-secret');
  const verify = t.mock.method(mail, 'verifyEmailConfiguration', async () => assert.fail('Must not connect'));
  t.mock.method(User, 'findById', async () => ({ role: 'VENDOR', status: 'ACTIVE' }));
  const app = express(); app.use(express.json()); app.use('/api/auth', routes);
  const server = app.listen(0, '127.0.0.1');
  await new Promise(resolve => server.once('listening', resolve));
  try {
    const url = `http://127.0.0.1:${server.address().port}/api/auth/admin/email-preflight`;
    const anonymous = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' });
    assert.equal(anonymous.status, 401);
    const vendor = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${jwt.sign({ id: 'vendor' }, process.env.JWT_SECRET)}` }, body: '{}' });
    assert.equal(vendor.status, 403); assert.equal(verify.mock.callCount(), 0);
  } finally { await new Promise(resolve => server.close(resolve)); }
});
