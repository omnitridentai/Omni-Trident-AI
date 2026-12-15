const { test } = require('node:test');
const assert = require('node:assert/strict');
const nodemailer = require('nodemailer');
const EmailJob = require('../models/EmailJob');
const { sendEmail, flushEmailQueue } = require('./emailService');

const setup = (t) => {
  for (const [key, value] of Object.entries({ SMTP_HOST: 'smtp.example.com', SMTP_PORT: '465', SMTP_USER: 'test@example.com', SMTP_PASS: 'test-only', MAIL_FROM: 'test@example.com' })) {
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
  assert.equal(sent.to, 'vendor@example.com'); assert.equal(sent.from, 'test@example.com');
  assert.ok(updates.mock.calls[0].arguments[1].$set.sentAt instanceof Date);
  assert.equal(updates.mock.calls[0].arguments[1].$unset.lastError, 1);
});

test('rejected SMTP recipients count as failed delivery', async (t) => {
  setup(t);
  t.mock.method(nodemailer, 'createTransport', () => ({ sendMail: async () => ({ rejected: ['vendor@example.com'] }) }));
  await assert.rejects(sendEmail({ to: 'vendor@example.com', subject: 'Test', text: 'Test' }), /rejected/);
});

test('tender jobs retain their admin sender and reply address during delivery', async (t) => {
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
  assert.equal(sent.from, 'HAMS <hamsadmin@gmail.com>');
  assert.equal(sent.replyTo, 'hamsadmin@gmail.com');
});
