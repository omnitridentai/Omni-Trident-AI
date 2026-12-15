const path = require('node:path');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });
const { verifyEmailConfiguration, sendEmail } = require('../utils/emailService');

async function main() {
  const args = process.argv.slice(2);
  if (args.length && (args.length !== 2 || args[0] !== '--to' || !/^\S+@\S+\.\S+$/.test(args[1]))) {
    throw new Error('Usage: npm run email:verify -- [--to recipient@example.com]');
  }
  await verifyEmailConfiguration();
  console.log('SMTP TLS connection and authentication verified.');
  if (args.length) {
    const result = await sendEmail({
      to: args[1],
      subject: 'HAMS Procurement email delivery test',
      text: 'This is a delivery test for HAMS Hospital Procurement.\n\nOTP verification and tender announcements use this same configured SMTP sender. This test does not create a registration, verification code, or tender.\n\nPlease check the received message sender and SPF, DKIM, and DMARC results before deploying to production.\n\nHAMS Hospital Procurement',
    });
    if (!result.accepted?.length) throw new Error('SMTP server did not confirm acceptance of the test recipient.');
    console.log('Test message accepted by SMTP. Confirm receipt and authentication results in the destination mailbox before production deployment.');
  } else {
    console.log('No email sent. Add --to recipient@example.com to test message delivery.');
  }
}

main().catch((error) => {
  // Provider errors can contain addresses, credentials or server responses.
  const code = /^[A-Z0-9_]{1,40}$/.test(error.code || '') ? ` (${error.code})` : '';
  const smtpCode = Number.isInteger(error.responseCode) ? ` SMTP ${error.responseCode}` : '';
  console.error(`Email preflight failed${code}${smtpCode}. Check backend SMTP environment variables, including SMTP_PASS. Production deployment must wait until authentication and delivery both pass.`);
  process.exitCode = 1;
});
