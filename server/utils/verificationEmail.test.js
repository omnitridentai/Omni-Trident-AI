const { test } = require('node:test');
const assert = require('node:assert/strict');
const nodemailer = require('nodemailer');
const { verificationEmail } = require('./verificationEmail');

test('branded OTP email compiles HTML, text and embedded logo with file and URL access disabled', async () => {
  const message = verificationEmail('vendor@example.com', '839274');
  assert.match(message.text, /839274/);
  assert.match(message.html, />839274<\/p>/);
  assert.ok(!message.html.includes('123456'));
  const attachment = message.attachments[0];
  assert.equal(attachment.contentType, 'image/jpeg');
  assert.ok(attachment.content.length > 0);
  assert.equal(attachment.content[0], 255);
  assert.equal(attachment.content[1], 216);
  assert.equal(attachment.path, undefined);
  assert.equal(attachment.href, undefined);
  assert.ok(message.html.includes(`cid:${attachment.cid}`));
  assert.ok(!/<img[^>]+src="https?:/i.test(message.html));
  const transport = nodemailer.createTransport({ streamTransport: true, buffer: true,
    disableFileAccess: true, disableUrlAccess: true });
  const compiled = await transport.sendMail({ ...message, from: 'HAMS Hospital Procurement <procurement@hamsgroup.com.np>' });
  const mime = compiled.message.toString();
  assert.match(mime, /Content-Type: multipart\/alternative/);
  assert.match(mime, /Content-Type: multipart\/related/);
  assert.match(mime, /Content-Type: text\/plain/);
  assert.match(mime, /Content-Type: text\/html/);
  assert.match(mime, /Content-ID: <hams-logo@hamsgroup\.com\.np>/);
  assert.match(mime, /Content-Disposition: inline/);
  assert.match(mime, /839274/);
});

test('template refuses malformed verification codes before constructing HTML', () => {
  for (const code of ['<script>', '12345', '1234567', 123456, null, '12345\n']) {
    assert.throws(() => verificationEmail('vendor@example.com', code), /Invalid verification code/);
  }
});
