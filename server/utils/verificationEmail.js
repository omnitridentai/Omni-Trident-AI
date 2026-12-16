const fs = require('node:fs');
const path = require('node:path');

const logo = fs.readFileSync(path.join(__dirname, '../assets/hams-logo.jpg'));
const LOGO_CID = 'hams-logo@hamsgroup.com.np';

function verificationEmail(to, code) {
  if (typeof code !== 'string' || !/^\d{6}$/.test(code)) throw new Error('Invalid verification code.');
  return {
    to,
    subject: 'Your HAMS email verification code',
    text: `Your HAMS vendor registration verification code is ${code}.\n\nIt expires in 10 minutes. Do not share this code.\nIf you did not request this, you can ignore this email.\n\nHAMS Hospital Procurement\nprocurement@hamsgroup.com.np\nhttps://tender.hamsgroup.com.np`,
    attachments: [{
      filename: 'hams-logo.jpg', content: logo, contentType: 'image/jpeg',
      contentDisposition: 'inline', cid: LOGO_CID,
    }],
    html: `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="light">
  <title>Verify your email address</title>
  <style>
    @media only screen and (max-width: 480px) {
      .outer { padding: 16px 8px !important; }
      .content { padding: 24px 18px !important; }
      .brand-name { font-size: 21px !important; }
      .brand-tagline { font-size: 12px !important; }
      .brand-logo { width: 68px !important; height: 68px !important; }
      .heading { font-size: 25px !important; }
      .otp { font-size: 38px !important; letter-spacing: 6px !important; }
    }
  </style>
</head>
<body style="margin:0;padding:0;background-color:#edf4fa;color:#15334b;font-family:Arial,Helvetica,sans-serif;">
  <div style="display:none;font-size:1px;color:#edf4fa;line-height:1px;max-height:0;max-width:0;opacity:0;overflow:hidden;mso-hide:all;">Verify your email to continue your HAMS vendor registration. Your code expires in 10 minutes.</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#edf4fa;">
    <tr><td class="outer" align="center" style="padding:36px 12px;">
      <!--[if mso]><table role="presentation" width="600" align="center"><tr><td><![endif]-->
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;background-color:#ffffff;border:1px solid #d8e3ed;border-radius:10px;overflow:hidden;">
        <tr><td><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td width="88%" height="8" bgcolor="#065d9d" style="font-size:0;line-height:8px;">&nbsp;</td><td height="8" bgcolor="#ed1c24" style="font-size:0;line-height:8px;">&nbsp;</td></tr></table></td></tr>
        <tr><td class="content" style="padding:28px 32px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
            <tr><td width="96" valign="middle" style="padding-right:16px;"><img class="brand-logo" src="cid:${LOGO_CID}" alt="HAMS Hospital, since 1997" width="80" height="80" style="display:block;width:80px;height:80px;border:0;"></td>
            <td valign="middle" style="border-left:1px solid #b6cde0;padding-left:18px;"><div class="brand-name" style="font-size:27px;font-weight:bold;line-height:1.2;"><span style="color:#ed1c24;">HAMS</span> <span style="color:#065d9d;">HOSPITAL</span></div><div class="brand-tagline" style="font-size:14px;line-height:1.5;color:#15334b;padding-top:5px;">Evidence Based Medicine</div></td></tr>
          </table>
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:24px;border-top:1px solid #cbdbe8;"><tr><td align="center" style="padding-top:20px;"><span style="display:inline-block;padding:10px 16px;border-radius:7px;background-color:#065d9d;color:#ffffff;font-size:12px;font-weight:bold;letter-spacing:1px;">PROCUREMENT &amp; TENDER PORTAL</span></td></tr></table>
          <div aria-hidden="true" style="text-align:center;font-size:42px;line-height:1.2;color:#065d9d;margin-top:22px;">&#9993;</div>
          <h1 class="heading" style="margin:14px 0 18px;text-align:center;font-size:29px;line-height:1.25;color:#073b6b;">Verify your email address</h1>
          <p style="margin:0 0 24px;text-align:center;font-size:16px;line-height:1.65;color:#263b50;">Thank you for registering with the HAMS Tender Portal. Enter the verification code below to continue.</p>
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#edf5fd;border:1px solid #9abfdf;border-radius:10px;">
            <tr><td align="center" style="padding:22px 12px;">
              <p style="margin:0 0 12px;font-size:12px;line-height:1.5;font-weight:bold;letter-spacing:1px;color:#065d9d;">YOUR VERIFICATION CODE</p>
              <p class="otp" style="margin:0;font-family:Arial,Helvetica,sans-serif;font-size:46px;font-weight:bold;letter-spacing:8px;line-height:1.3;color:#073b6b;white-space:nowrap;">${code}</p>
              <p style="margin:14px 0 0;font-size:14px;line-height:1.5;color:#263b50;">Valid for <strong style="color:#c71924;">10 minutes</strong></p>
            </td></tr>
          </table>
          <p style="margin:24px 0 8px;text-align:center;font-size:15px;line-height:1.6;font-weight:bold;color:#073b6b;">Do not share this code with anyone.</p>
          <p style="margin:0;text-align:center;font-size:13px;line-height:1.7;color:#526578;">If you did not request this code, you can safely ignore this email.</p>
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:26px;border-top:1px solid #cbdbe8;"><tr><td align="center" style="padding-top:20px;">
            <p style="margin:0 0 7px;font-size:15px;line-height:1.5;font-weight:bold;color:#073b6b;">HAMS Hospital Procurement</p>
            <p style="margin:0;font-size:13px;line-height:1.9;"><a href="mailto:procurement@hamsgroup.com.np" style="color:#065d9d;text-decoration:none;">procurement@hamsgroup.com.np</a><br><a href="https://tender.hamsgroup.com.np" style="color:#065d9d;text-decoration:none;">tender.hamsgroup.com.np</a></p>
          </td></tr></table>
        </td></tr>
        <tr><td height="8" bgcolor="#065d9d" style="font-size:0;line-height:8px;">&nbsp;</td></tr>
      </table>
      <!--[if mso]></td></tr></table><![endif]-->
    </td></tr>
  </table>
</body>
</html>`,
  };
}

module.exports = { verificationEmail };
