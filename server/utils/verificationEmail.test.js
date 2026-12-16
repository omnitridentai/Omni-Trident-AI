const { test } = require('node:test');
const assert = require('node:assert/strict');
const nodemailer = require('nodemailer');
const { verificationEmail } = require('./verificationEmail');

test('branded OTP email compiles HTML and text without any logo attachment', async () => {
  const message = verificationEmail('vendor@example.com', '839274');
  assert.match(message.text, /839274/);
  assert.match(message.html, />839274<\/p>/);
  assert.ok(!message.html.includes('123456'));
  assert.equal(message.attachments, undefined);
  assert.match(message.html, /src="https:\/\/tender\.hamsgroup\.com\.np\/email\/hams-logo\.jpg"/);
  assert.ok(!message.html.includes('cid:'));
  const transport = nodemailer.createTransport({ streamTransport: true, buffer: true,
    disableFileAccess: true, disableUrlAccess: true });
  const compiled = await transport.sendMail({ ...message, from: 'HAMS Hospital Procurement <procurement@hamsgroup.com.np>' });
  const mime = compiled.message.toString();
  assert.match(mime, /Content-Type: multipart\/alternative/);
  assert.doesNotMatch(mime, /Content-Type: multipart\/related/);
  assert.match(mime, /Content-Type: text\/plain/);
  assert.match(mime, /Content-Type: text\/html/);
  assert.doesNotMatch(mime, /Content-ID:|Content-Disposition:|Content-Type: image\//);
  assert.match(mime, /839274/);
});

test('template refuses malformed verification codes before constructing HTML', () => {
  for (const code of ['<script>', '12345', '1234567', 123456, null, '12345\n']) {
    assert.throws(() => verificationEmail('vendor@example.com', code), /Invalid verification code/);
  }
});
