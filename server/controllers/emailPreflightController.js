const emailService = require('../utils/emailService');
const { successResponse, errorResponse } = require('../utils/apiResponse');

const previewOnly = (req, res, next) => process.env.VERCEL_ENV === 'preview'
  ? next() : errorResponse(res, 'Route not found.', 404);

async function emailPreflight(req, res) {
  if (req.body.sendTest !== undefined && typeof req.body.sendTest !== 'boolean') {
    return errorResponse(res, 'sendTest must be a boolean.', 400);
  }
  const recipient = process.env.EMAIL_TEST_RECIPIENT;
  if (req.body.sendTest && (!recipient || !/^[^\s,;<>@]+@[^\s,;<>@]+\.[^\s,;<>@]+$/.test(recipient))) {
    return errorResponse(res, 'Set one EMAIL_TEST_RECIPIENT in the backend Preview environment.', 400);
  }
  try {
    await emailService.verifyEmailConfiguration();
    if (req.body.sendTest) {
      const result = await emailService.sendEmail({
        to: recipient,
        subject: 'HAMS Procurement email delivery test',
        text: 'This is a Preview delivery test for HAMS Hospital Procurement.\n\nOTP verification and tender announcements use this same configured SMTP sender. This test does not create a registration, verification code, or tender.\n\nPlease confirm receipt, sender address, and SPF/DKIM/DMARC results before production deployment.\n\nHAMS Hospital Procurement',
      });
      if (!result.accepted?.length) throw new Error('Recipient not accepted');
    }
    return successResponse(res, 'SMTP authentication verified.', {
      authenticated: true, testAccepted: Boolean(req.body.sendTest),
      sender: process.env.MAIL_FROM,
      ...(req.body.sendTest ? { recipient } : {}),
    });
  } catch (error) {
    const code = /^[A-Z0-9_]{1,40}$/.test(error.code || '') ? error.code : 'SMTP_CHECK_FAILED';
    return errorResponse(res, `Email preflight failed (${code}). Check backend SMTP settings.`, 502);
  }
}

module.exports = { previewOnly, emailPreflight };
