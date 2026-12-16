const { test } = require('node:test');
const assert = require('node:assert/strict');
const nodemailer = require('nodemailer');
const EmailJob = require('../models/EmailJob');
const { sendEmail, verifyEmailConfiguration, flushEmailQueue } = require('./emailService');

const setup = (t) => {
  for (const [key, value] of Object.entries({ SMTP_HOST: 'smtp.zoho.com', SMTP_PORT: '465', SMTP_USER: 'procurement@hamsgroup.com.np', SMTP_PASS: 'test-only', MAIL_FROM: 'HAMS Hospital Procurement <procurement@hamsgroup.com.np>', MAIL_REPLY_TO: 'procurement@hamsgroup.com.np' })) {
    const before = process.env[key]; process.env[key] = value;
    t.after(() => { if (before === undefined) delete process.env[key]; else process.env[key] = before; });
  }
};

test('SMTP failures leave durable jobs unsent with a future retry', async (t) => {
  setup(t);
  t.mock.method(nodemailer, 'createTransport', () => ({ sendMail: async () => {
    throw Object.assign(new Error('Sensitive SMTP server response'), { code: 'EAUTH', responseCode: 535, command: 'AUTH PLAIN' });
  } }));
  let read = false;
  t.mock.method(EmailJob, 'findOneAndUpdate', async () => { if (read) return null; read = true; return { _id: 'job', to: 'vendor@example.com', subject: 'Test', text: 'Test', attempts: 1 }; });
  const updates = t.mock.method(EmailJob, 'updateOne', async () => ({}));
  await flushEmailQueue();
  const saved = updates.mock.calls[0].arguments[1].$set;
  assert.ok(saved.nextAttemptAt > new Date()); assert.equal(saved.sentAt, undefined);
  assert.equal(saved.lastError.code, 'EAUTH');
  assert.equal(saved.lastError.responseCode, 535);
  assert.equal(saved.lastError.command, 'AUTH PLAIN');
  assert.ok(!JSON.stringify(saved).includes('Sensitive SMTP server response'));
});

test('SMTP acceptance marks the queued message sent', async (t) => {
  setup(t);
  let sent;
  t.mock.method(nodemailer, 'createTransport', (options) => { assert.equal(options.secure, true); return { sendMail: async (message) => { sent = message; return { accepted: [message.to], rejected: [] }; } }; });
  let read = false;
  t.mock.method(EmailJob, 'findOneAndUpdate', async () => { if (read) return null; read = true; return { _id: 'job', to: 'vendor@example.com', subject: 'Test', text: 'Test' }; });
  const updates = t.mock.method(EmailJob, 'updateOne', async () => ({}));
  await flushEmailQueue();
  assert.equal(sent.to, 'vendor@example.com'); assert.equal(sent.from, process.env.MAIL_FROM);
  assert.ok(updates.mock.calls[0].arguments[1].$set.sentAt instanceof Date);
  assert.equal(updates.mock.calls[0].arguments[1].$unset.lastError, 1);
});

test('rejected SMTP recipients count as failed delivery', async (t) => {
  setup(t);
  t.mock.method(nodemailer, 'createTransport', () => ({ sendMail: async () => ({ rejected: ['vendor@example.com'] }) }));
  await assert.rejects(sendEmail({ to: 'vendor@example.com', subject: 'Test', text: 'Test' }), /rejected/);
});

test('queued HTML retains the branded template and plain-text fallback without adding attachments', async (t) => {
  setup(t);
  const { verificationEmail } = require('./verificationEmail');
  const message = verificationEmail('vendor@example.com', '123456');
  const job = new EmailJob(message);
  assert.equal(job.html, message.html);
  let sent;
  t.mock.method(nodemailer, 'createTransport', () => ({ sendMail: async (mail) => {
    sent = mail; return { accepted: [mail.to], rejected: [] };
  } }));
  let read = false;
  t.mock.method(EmailJob, 'findOneAndUpdate', async () => { if (read) return null; read = true; return job; });
  t.mock.method(EmailJob, 'updateOne', async () => ({}));
  await flushEmailQueue();
  assert.equal(sent.html, message.html);
  assert.equal(sent.text, message.text);
  assert.equal(sent.attachments, undefined);
  assert.equal(sent.from, process.env.MAIL_FROM);
});

test('legacy tender jobs use the configured Zoho sender instead of the old admin Gmail', async (t) => {
  setup(t);
  let sent;
  t.mock.method(nodemailer, 'createTransport', () => ({ sendMail: async (message) => {
    sent = message; return { rejected: [] };
  } }));
  let read = false;
  t.mock.method(EmailJob, 'findOneAndUpdate', async () => {
    if (read) return null;
    read = true;
    return { _id: 'job', from: 'HAMS <hamsadmin@gmail.com>', replyTo: 'hamsadmin@gmail.com', to: 'vendor@example.com', subject: 'New tender', text: 'Details' };
  });
  t.mock.method(EmailJob, 'updateOne', async () => ({}));
  await flushEmailQueue();
  assert.equal(sent.from, process.env.MAIL_FROM);
  assert.equal(sent.replyTo, 'procurement@hamsgroup.com.np');
});

test('direct messages cannot override the configured sender or reply address', async (t) => {
  setup(t);
  let sent;
  t.mock.method(nodemailer, 'createTransport', () => ({ sendMail: async (message) => {
    sent = message; return { rejected: [] };
  } }));
  await sendEmail({ to: 'vendor@example.com', from: 'old@gmail.com', replyTo: 'old@gmail.com', subject: 'Test', text: 'Test' });
  assert.equal(sent.from, process.env.MAIL_FROM);
  assert.equal(sent.replyTo, process.env.SMTP_USER);
});

test('preflight verifies Zoho authentication over SSL without sending any messages', async (t) => {
  setup(t);
  let verified = false, closed = false;
  t.mock.method(nodemailer, 'createTransport', (options) => {
    assert.equal(options.host, 'smtp.zoho.com');
    assert.equal(options.port, 465);
    assert.equal(options.secure, true);
    assert.deepEqual(options.auth, { user: 'procurement@hamsgroup.com.np', pass: 'test-only' });
    return { verify: async () => { verified = true; }, close: () => { closed = true; } };
  });
  await verifyEmailConfiguration();
  assert.equal(verified, true);
  assert.equal(closed, true);
});

test('missing App Password prevents SMTP connection and authentication', async (t) => {
  setup(t);
  process.env.SMTP_PASS = '';
  const connect = t.mock.method(nodemailer, 'createTransport', () => { throw new Error('Should not connect'); });
  await assert.rejects(verifyEmailConfiguration(), /not configured/);
  assert.equal(connect.mock.callCount(), 0);
});

test('preflight reports SMTP authentication failure and closes the connection', async (t) => {
  setup(t);
  let closed = false;
  t.mock.method(nodemailer, 'createTransport', () => ({
    verify: async () => { throw Object.assign(new Error('Authentication failed'), { code: 'EAUTH' }); },
    close: () => { closed = true; },
  }));
  await assert.rejects(verifyEmailConfiguration(), { code: 'EAUTH' });
  assert.equal(closed, true);
});
