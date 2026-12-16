const { test } = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('crypto');
const nodemailer = require('nodemailer');
const User = require('../models/User');
const Verification = require('../models/EmailVerification');
const RateLimit = require('../models/OtpRateLimit');
const mail = require('../utils/emailService');
const { sendOtp, verifyOtp, hashProof } = require('./emailVerificationController');

const response = () => ({ code: 200, status(code) { this.code = code; return this; }, json(body) { this.body = body; return this; } });
const request = (body) => ({ body, ip: '127.0.0.1' });
const setup = (t) => {
  const oldSecret = process.env.JWT_SECRET;
  process.env.JWT_SECRET = 'test-only-email-verification-secret';
  t.after(() => { if (oldSecret === undefined) delete process.env.JWT_SECRET; else process.env.JWT_SECRET = oldSecret; });
  t.mock.method(RateLimit, 'findOneAndUpdate', async () => ({ count: 1 }));
  t.mock.method(mail, 'isEmailConfigured', () => true);
  t.mock.method(User, 'exists', async () => null);
};

test('OTP sends to normalized email and stores only a keyed digest, never returning the code', async (t) => {
  setup(t);
  let stored;
  let sent;
  t.mock.method(Verification, 'findOneAndUpdate', async (filter, update) => { assert.equal(filter.email, 'vendor@example.com'); stored = update.$set; return {}; });
  t.mock.method(mail, 'sendEmail', async (message) => { sent = message; });
  const res = response();
  await sendOtp(request({ email: ' Vendor@Example.com ' }), res);
  assert.equal(res.code, 200);
  const code = sent.text.match(/\b\d{6}\b/)[0];
  assert.equal(sent.to, 'vendor@example.com');
  assert.ok(sent.html.includes(`>${code}</p>`));
  assert.match(sent.html, /Verify your email address/);
  assert.ok(Buffer.isBuffer(sent.attachments[0].content));
  assert.equal(stored.codeHash, crypto.createHmac('sha256', process.env.JWT_SECRET).update(`vendor@example.com:${code}`).digest('hex'));
  assert.ok(stored.expiresAt > new Date());
  assert.ok(!JSON.stringify(res.body).includes(code));
  assert.equal(stored.attempts, 0);
});

test('OTP cannot send without email configuration or when email/IP rate limit is exhausted', async (t) => {
  setup(t);
  const send = t.mock.method(mail, 'sendEmail', async () => {});
  t.mock.method(mail, 'isEmailConfigured', () => false);
  let res = response();
  await sendOtp(request({ email: 'vendor@example.com' }), res);
  assert.equal(res.code, 503);
  t.mock.method(mail, 'isEmailConfigured', () => true);
  t.mock.method(RateLimit, 'findOneAndUpdate', async () => ({ count: 99 }));
  res = response();
  await sendOtp(request({ email: 'vendor@example.com' }), res);
  assert.equal(res.code, 429);
  assert.equal(send.mock.callCount(), 0);
});

test('registration OTP reaches the shared SMTP service with the configured Zoho sender', async (t) => {
  setup(t);
  for (const [key, value] of Object.entries({ SMTP_HOST: 'smtp.zoho.com', SMTP_PORT: '465', SMTP_USER: 'procurement@hamsgroup.com.np', SMTP_PASS: 'test-only', MAIL_FROM: 'HAMS Hospital Procurement <procurement@hamsgroup.com.np>', MAIL_REPLY_TO: 'procurement@hamsgroup.com.np' })) {
    const before = process.env[key]; process.env[key] = value;
    t.after(() => { if (before === undefined) delete process.env[key]; else process.env[key] = before; });
  }
  t.mock.method(Verification, 'findOneAndUpdate', async () => ({}));
  let sent;
  t.mock.method(nodemailer, 'createTransport', () => ({ sendMail: async (message) => {
    sent = message; return { rejected: [] };
  } }));
  const res = response();
  await sendOtp(request({ email: 'vendor@example.com' }), res);
  assert.equal(res.code, 200);
  assert.equal(sent.from, process.env.MAIL_FROM);
  assert.equal(sent.replyTo, 'procurement@hamsgroup.com.np');
  assert.equal(sent.to, 'vendor@example.com');
  assert.match(sent.subject, /verification code/);
  assert.match(sent.html, /cid:hams-logo@hamsgroup\.com\.np/);
  assert.match(sent.html, /#065d9d/);
  assert.equal(sent.attachments[0].contentDisposition, 'inline');
});

test('resending inside cooldown does not send another message', async (t) => {
  setup(t);
  const send = t.mock.method(mail, 'sendEmail', async () => {});
  t.mock.method(Verification, 'findOneAndUpdate', async (filter) => { assert.ok(filter.$or[0].sentAt.$lte < new Date()); throw Object.assign(new Error('duplicate'), { code: 11000 }); });
  const res = response();
  await sendOtp(request({ email: 'vendor@example.com' }), res);
  assert.equal(res.code, 429);
  assert.equal(send.mock.callCount(), 0);
});

test('failed SMTP delivery invalidates the unsent code and reports failure', async (t) => {
  setup(t);
  t.mock.method(Verification, 'findOneAndUpdate', async () => ({}));
  t.mock.method(mail, 'sendEmail', async () => { throw new Error('SMTP unavailable'); });
  const remove = t.mock.method(Verification, 'deleteOne', async () => ({}));
  const res = response();
  await sendOtp(request({ email: 'vendor@example.com' }), res);
  assert.equal(res.code, 503);
  assert.equal(remove.mock.calls[0].arguments[0].email, 'vendor@example.com');
  assert.equal(remove.mock.calls[0].arguments[0].codeHash.length, 64);
});

test('wrong, expired, exhausted and replayed codes never return a verification proof', async (t) => {
  setup(t);
  const hash = crypto.createHmac('sha256', process.env.JWT_SECRET).update('vendor@example.com:123456').digest('hex');
  const save = t.mock.method(Verification, 'updateOne', async () => ({ modifiedCount: 0 }));
  t.mock.method(Verification, 'findOneAndUpdate', async (filter) => {
    assert.equal(filter.attempts.$lt, 5); assert.ok(filter.expiresAt.$gt instanceof Date); assert.equal(filter.verifiedAt, null);
    return { _id: 'record', codeHash: hash };
  });
  let res = response();
  await verifyOtp(request({ email: 'vendor@example.com', code: '654321' }), res);
  assert.equal(res.code, 400); assert.equal(save.mock.callCount(), 0);
  res = response();
  await verifyOtp(request({ email: 'vendor@example.com', code: '123456' }), res);
  assert.equal(res.code, 400); assert.equal(res.body.data, undefined);
  t.mock.method(Verification, 'findOneAndUpdate', async () => null);
  res = response();
  await verifyOtp(request({ email: 'vendor@example.com', code: '123456' }), res);
  assert.equal(res.code, 400);
});

test('correct OTP produces an email-bound, single-use proof with two-hour expiry', async (t) => {
  setup(t);
  const codeHash = crypto.createHmac('sha256', process.env.JWT_SECRET).update('vendor@example.com:123456').digest('hex');
  t.mock.method(Verification, 'findOneAndUpdate', async () => ({ _id: 'record', codeHash }));
  let saved;
  t.mock.method(Verification, 'updateOne', async (filter, update) => { assert.equal(filter.codeHash, codeHash); assert.equal(filter.verifiedAt, null); saved = update.$set; return { modifiedCount: 1 }; });
  const res = response();
  await verifyOtp(request({ email: 'vendor@example.com', code: '123456' }), res);
  assert.equal(res.code, 200);
  assert.match(res.body.data.verificationToken, /^[a-f0-9]{64}$/);
  assert.equal(saved.proofHash, hashProof(res.body.data.verificationToken));
  assert.ok(saved.expiresAt.getTime() > Date.now() + 7190000);
});
