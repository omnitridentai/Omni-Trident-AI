const nodemailer = require('nodemailer');
const EmailJob = require('../models/EmailJob');

const isEmailConfigured = () => Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS && process.env.MAIL_FROM);

const createEmailTransport = () => {
  if (!isEmailConfigured()) throw new Error('Email service is not configured. Please contact HAMS Hospital.');
  const port = Number(process.env.SMTP_PORT || 465);
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST, port, secure: port === 465, requireTLS: port !== 465,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    connectionTimeout: 15000, greetingTimeout: 15000, socketTimeout: 20000,
    disableFileAccess: true, disableUrlAccess: true,
  });
};

const verifyEmailConfiguration = async () => {
  const transport = createEmailTransport();
  try {
    await transport.verify();
  } finally {
    transport.close?.();
  }
};

const sendEmail = async (message) => {
  const transport = createEmailTransport();
  try {
    // Apply the server-side sender last. Old queued jobs and admin login emails
    // must never override the mailbox authenticated with the SMTP provider.
    const result = await transport.sendMail({
      ...message,
      from: process.env.MAIL_FROM,
      replyTo: process.env.MAIL_REPLY_TO || process.env.SMTP_USER,
    });
    if (result.rejected?.length) throw new Error('Email recipient was rejected.');
    return result;
  } finally {
    transport.close?.();
  }
};

// Jobs are stored with the registration/status transaction, so SMTP failures
// cannot lose notifications or make a successful registration look unsuccessful.
let processing = false;
const flushEmailQueue = async () => {
  if (processing || !isEmailConfigured()) return;
  processing = true;
  try {
    for (let i = 0; i < 20; i++) {
      const now = new Date();
      const job = await EmailJob.findOneAndUpdate(
        { sentAt: null, nextAttemptAt: { $lte: now } },
        { $set: { nextAttemptAt: new Date(Date.now() + 5 * 60000) }, $inc: { attempts: 1 } },
        { new: true, sort: { createdAt: 1 } }
      );
      if (!job) break;
      try {
        await sendEmail({
          to: job.to, subject: job.subject, text: job.text,
          ...(job.html ? { html: job.html } : {}),
        });
        await EmailJob.updateOne({ _id: job._id }, { $set: { sentAt: new Date() }, $unset: { lastError: 1 } });
      } catch (error) {
        // Persist only diagnostic codes, never SMTP messages, passwords, or tokens.
        const lastError = {
          code: /^[A-Z0-9_]{1,40}$/.test(error.code || '') ? error.code : 'DELIVERY_FAILED',
          ...(Number.isInteger(error.responseCode) ? { responseCode: error.responseCode } : {}),
          ...(/^[A-Z0-9 -]{1,40}$/.test(error.command || '') ? { command: error.command } : {}),
          attemptedAt: new Date(),
        };
        console.error(`Email delivery deferred (${lastError.code}); automatic retry scheduled.`);
        await EmailJob.updateOne({ _id: job._id }, { $set: {
          nextAttemptAt: new Date(Date.now() + Math.min(60, 2 ** Math.min(job.attempts, 6)) * 60000),
          lastError,
        } });
      }
    }
  } catch { console.error('Could not process email queue; will retry.'); }
  finally { processing = false; }
};

const startEmailWorker = () => {
  const timer = setInterval(flushEmailQueue, 30000);
  timer.unref();
  void flushEmailQueue();
};

const loginUrl = () => `${(process.env.CLIENT_URL || 'http://localhost:5173').replace(/\/$/, '')}/login`;
const decisionEmail = (vendor, status, reason) => ({
  to: vendor.email,
  subject: `HAMS vendor registration ${status === 'APPROVED' ? 'approved' : 'declined'}`,
  text: status === 'APPROVED'
    ? `Dear ${vendor.contactPerson},\n\nYour registration for ${vendor.companyName}, payment and company documents have been approved.\n\nLog in with your registered email and the password you created during registration: ${loginUrl()}\n\nHAMS Hospital Procurement`
    : `Dear ${vendor.contactPerson},\n\nYour registration for ${vendor.companyName} has been declined.\nReason: ${reason}\n\nPlease contact HAMS Hospital Procurement with any questions.`,
});

module.exports = { sendEmail, verifyEmailConfiguration, isEmailConfigured, flushEmailQueue, startEmailWorker, decisionEmail };
