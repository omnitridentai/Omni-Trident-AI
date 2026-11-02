const crypto = require('crypto');
const User = require('../models/User');
const EmailVerification = require('../models/EmailVerification');
const OtpRateLimit = require('../models/OtpRateLimit');
const emailService = require('../utils/emailService');
const { successResponse, errorResponse } = require('../utils/apiResponse');

const normalizeEmail = (email) => typeof email === 'string' ? email.trim().toLowerCase() : '';
const validEmail = (email) => email.length <= 254 && /^\S+@\S+\.\S+$/.test(email);
const hashProof = (value) => crypto.createHash('sha256').update(value).digest('hex');
const hashCode = (email, code) => crypto.createHmac('sha256', process.env.JWT_SECRET).update(`${email}:${code}`).digest('hex');

const withinLimit = async (key, limit) => {
  const bucket = Math.floor(Date.now() / 3600000);
  const record = await OtpRateLimit.findOneAndUpdate(
    { _id: hashProof(`${key}:${bucket}`) },
    { $inc: { count: 1 }, $setOnInsert: { expiresAt: new Date((bucket + 2) * 3600000) } },
    { upsert: true, new: true }
  );
  return record.count <= limit;
};

const sendOtp = async (req, res) => {
  const email = normalizeEmail(req.body.email);
  if (!validEmail(email)) return errorResponse(res, 'Enter a valid email address.', 400);
  if (!emailService.isEmailConfigured()) return errorResponse(res, 'Email verification is not available yet. Please contact HAMS Hospital.', 503);
  try {
    if (!(await withinLimit(`send-ip:${req.ip}`, 20)) || !(await withinLimit(`send-email:${email}`, 5))) return errorResponse(res, 'Too many OTP requests. Please try again in one hour.', 429);
    if (await User.exists({ email })) return errorResponse(res, 'An account with this email already exists.', 409);
    const code = String(crypto.randomInt(100000, 1000000));
    const codeHash = hashCode(email, code);
    const now = new Date();
    try {
      await EmailVerification.findOneAndUpdate(
        { email, $or: [{ sentAt: { $lte: new Date(Date.now() - 60000) } }, { sentAt: null }] },
        { $set: { codeHash, sentAt: now, expiresAt: new Date(Date.now() + 10 * 60000), attempts: 0 }, $unset: { verifiedAt: '', proofHash: '' } },
        { upsert: true, new: true }
      );
    } catch (err) {
      if (err.code === 11000) return errorResponse(res, 'Wait 60 seconds before requesting another code.', 429);
      throw err;
    }
    try {
      await emailService.sendEmail({ to: email, subject: 'Your HAMS email verification code', text: `Your HAMS vendor registration verification code is ${code}.\n\nIt expires in 10 minutes. Do not share this code.\nIf you did not request this, you can ignore this email.` });
    } catch {
      await EmailVerification.deleteOne({ email, codeHash });
      return errorResponse(res, 'Could not send the verification email. Please try again or contact HAMS Hospital.', 503);
    }
    return successResponse(res, 'Verification code sent. Check your inbox and spam folder.', { resendAfter: 60, expiresIn: 600 });
  } catch { return errorResponse(res, 'Could not request verification. Please try again.', 500); }
};

const verifyOtp = async (req, res) => {
  const email = normalizeEmail(req.body.email);
  if (!validEmail(email) || typeof req.body.code !== 'string' || !/^\d{6}$/.test(req.body.code)) return errorResponse(res, 'Enter the six-digit code from your email.', 400);
  try {
    if (!(await withinLimit(`verify-ip:${req.ip}`, 60))) return errorResponse(res, 'Too many verification attempts. Try again later.', 429);
    const record = await EmailVerification.findOneAndUpdate(
      { email, expiresAt: { $gt: new Date() }, attempts: { $lt: 5 }, verifiedAt: null },
      { $inc: { attempts: 1 } }, { new: true }
    );
    if (!record) return errorResponse(res, 'Code expired, already used, or too many attempts. Request a new code.', 400);
    const expected = Buffer.from(record.codeHash, 'hex');
    const actual = Buffer.from(hashCode(email, req.body.code), 'hex');
    if (!crypto.timingSafeEqual(expected, actual)) return errorResponse(res, 'Incorrect verification code.', 400);
    const verificationToken = crypto.randomBytes(32).toString('hex');
    const verified = await EmailVerification.updateOne(
      { _id: record._id, codeHash: record.codeHash, verifiedAt: null, expiresAt: { $gt: new Date() } },
      { $set: { verifiedAt: new Date(), proofHash: hashProof(verificationToken), expiresAt: new Date(Date.now() + 2 * 3600000) } }
    );
    if (!verified.modifiedCount) return errorResponse(res, 'Code has changed or was already used. Request a new code.', 400);
    return successResponse(res, 'Email verified.', { verificationToken, expiresIn: 7200 });
  } catch { return errorResponse(res, 'Could not verify your email. Please try again.', 500); }
};

module.exports = { sendOtp, verifyOtp, normalizeEmail, validEmail, hashProof };
