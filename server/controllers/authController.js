const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const EmailVerification = require('../models/EmailVerification');
const EmailJob = require('../models/EmailJob');
const emailService = require('../utils/emailService');
const { normalizeEmail, validEmail, hashProof } = require('./emailVerificationController');
const User = require('../models/User');
const VendorProfile = require('../models/VendorProfile');
const { parseVendorContact } = require('../utils/vendorContact');
const { parseVendorProducts } = require('../utils/vendorProducts');
const { parseVendorCompany, parseDocument } = require('../utils/vendorCompany');
const { successResponse, errorResponse } = require('../utils/apiResponse');
const { createAuditLog } = require('../utils/auditLogger');
const { AUDIT_ACTIONS } = require('../models/AuditLog');
const { createNotification, notifyAdmins, NOTIFICATION_TYPES } = require('../utils/notificationService');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
};

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'strict',
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
};

// @desc    Admin login
// @route   POST /api/auth/admin/login
// @access  Public
const adminLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return errorResponse(res, 'Email and password are required.', 400);
    }

    const user = await User.findOne({ email: email.toLowerCase(), role: 'ADMIN' }).select('+password');

    if (!user || !(await user.comparePassword(password))) {
      return errorResponse(res, 'Invalid credentials.', 401);
    }

    if (user.status === 'INACTIVE') {
      return errorResponse(res, 'Account deactivated. Contact support.', 403);
    }

    user.lastLogin = new Date();
    await user.save();

    const token = generateToken(user._id);
    res.cookie('token', token, cookieOptions);

    await createAuditLog({
      userId: user._id,
      action: AUDIT_ACTIONS.USER_LOGIN,
      entityType: 'User',
      entityId: user._id,
      description: `Admin ${user.email} logged in`,
      ipAddress: req.ip,
    });

    return successResponse(res, 'Login successful.', {
      token,
      user: { _id: user._id, name: user.name, email: user.email, role: user.role },
    });
  } catch (err) {
    return errorResponse(res, 'Server error during login.', 500);
  }
};

// @desc    Vendor login
// @route   POST /api/auth/vendor/login
// @access  Public
const vendorLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return errorResponse(res, 'Email and password are required.', 400);
    }

    const user = await User.findOne({ email: email.toLowerCase(), role: 'VENDOR' }).select('+password');

    if (!user || !(await user.comparePassword(password))) {
      return errorResponse(res, 'Invalid credentials.', 401);
    }

    // Check vendor approval status
    const vendorProfile = await VendorProfile.findOne({ userId: user._id });
    if (!vendorProfile) {
      return errorResponse(res, 'Vendor profile not found.', 404);
    }

    if (vendorProfile.approvalStatus === 'PENDING') {
      return errorResponse(res, 'Your account is pending admin approval. You will be notified once approved.', 403);
    }

    if (vendorProfile.approvalStatus === 'REJECTED') {
      return errorResponse(
        res,
        `Your account has been rejected. Reason: ${vendorProfile.rejectionReason || 'Not specified'}`,
        403
      );
    }

    if (vendorProfile.approvalStatus === 'SUSPENDED') {
      return errorResponse(res, 'Your account has been suspended. Please contact the hospital.', 403);
    }

    user.lastLogin = new Date();
    await user.save();

    const token = generateToken(user._id);
    res.cookie('token', token, cookieOptions);

    await createAuditLog({
      userId: user._id,
      action: AUDIT_ACTIONS.USER_LOGIN,
      entityType: 'User',
      entityId: user._id,
      description: `Vendor ${user.email} logged in`,
      ipAddress: req.ip,
    });

    return successResponse(res, 'Login successful.', {
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        companyName: vendorProfile.companyName,
        approvalStatus: vendorProfile.approvalStatus,
      },
    });
  } catch (err) {
    return errorResponse(res, 'Server error during login.', 500);
  }
};

// @desc    Vendor registration
// @route   POST /api/auth/vendor/register
// @access  Public
const vendorRegister = async (req, res) => {
  let session;
  try {
    const {
      email, password,
      companyName, registrationNumber,
      address, city, district, province, website,
      businessType, yearsInBusiness, productCategories,
      description, brandsRepresented, hospitalExperience,
    } = req.body;

    let contact;
    let company;
    let paymentScreenshot;
    let products;
    const normalizedEmail = normalizeEmail(email);
    if (!validEmail(normalizedEmail) || typeof password !== 'string' || password.length < 8 || password.length > 128) return errorResponse(res, 'Enter a valid email and a password of 8–128 characters.', 400);
    if (typeof req.body.verificationToken !== 'string' || !/^[a-f0-9]{64}$/.test(req.body.verificationToken)) return errorResponse(res, 'Verify your email before submitting registration.', 400);
    if (!['ESEWA', 'CONNECT_IPS', 'BANKING'].includes(req.body.paymentMethod)) return errorResponse(res, 'Select a payment method.', 400);
    for (const [key, value] of Object.entries({ companyName, registrationNumber, address, city, district, province, businessType })) {
      if (typeof value !== 'string' || !value.trim()) return errorResponse(res, `${key} is required.`, 400);
    }
    try {
      contact = parseVendorContact(req.body);
      products = parseVendorProducts(productCategories, req.body.otherProducts);
      company = parseVendorCompany(req.body);
      paymentScreenshot = parseDocument(req.body.paymentScreenshot, 'Payment screenshot');
      if (!['image/jpeg', 'image/png'].includes(paymentScreenshot.contentType)) throw new Error('Payment screenshot must be a JPG or PNG image up to 500 KB.');
    } catch (err) {
      return errorResponse(res, err.message, 400);
    }
    const { name, firstName, middleLastName, phone, alternatePhone } = contact;

    // Check for existing email
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return errorResponse(res, 'An account with this email already exists.', 409);
    }

    let user;
    let profile;
    const admins = await User.find({ role: 'ADMIN', status: 'ACTIVE' });
    // Consume the verified-email proof, create both records, and queue emails
    // atomically. A failed submission can be retried without orphan accounts.
    session = await mongoose.startSession();
    await session.withTransaction(async () => {
      const verification = await EmailVerification.findOneAndDelete({
        email: normalizedEmail, proofHash: hashProof(req.body.verificationToken),
        verifiedAt: { $ne: null }, expiresAt: { $gt: new Date() },
      }, { session });
      if (!verification) { const error = new Error('Email verification expired or was already used. Verify your email again.'); error.statusCode = 400; throw error; }
    [user] = await User.create([{
      name,
      firstName,
      middleLastName,
      email: normalizedEmail,
      password,
      role: 'VENDOR',
      status: 'ACTIVE',
    }], { session });

    // Create vendor profile
    [profile] = await VendorProfile.create([{
      userId: user._id,
      companyName,
      contactPerson: name,
      phone,
      alternatePhone,
      email: normalizedEmail,
      registrationNumber,
      ...company,
      address,
      city,
      district,
      province,
      website: website || '',
      businessType,
      yearsInBusiness: Number(yearsInBusiness),
      ...products,
      description,
      brandsRepresented: brandsRepresented || '',
      hospitalExperience: hospitalExperience || '',
      approvalStatus: 'PENDING',
      emailVerifiedAt: verification.verifiedAt,
      payment: { method: req.body.paymentMethod, amount: 5000, currency: 'NPR', status: 'PENDING', screenshot: paymentScreenshot, submittedAt: new Date() },
    }], { session });
      const baseUrl = (process.env.CLIENT_URL || 'http://localhost:5173').replace(/\/$/, '');
      const adminRecipients = [...new Set([...admins.map((a) => a.email), ...(process.env.ADMIN_NOTIFICATION_EMAIL || '').split(',').map((v) => v.trim()).filter(Boolean)])];
      await EmailJob.create([
        { to: normalizedEmail, subject: 'HAMS registration submitted — awaiting approval', text: `Dear ${name},\n\nYour registration for ${companyName} and NPR 5,000 payment screenshot have been submitted. Please wait while HAMS reviews your payment and company documents.\n\nWe will email you when your account is approved or declined. After approval, use your registered email and the password you created to log in.\n\nHAMS Hospital Procurement` },
        ...adminRecipients.map((to) => ({ to, subject: `Vendor registration and payment review: ${companyName}`, text: `${companyName} (${normalizedEmail}) submitted a vendor registration with a payment screenshot for NPR 5,000 via ${req.body.paymentMethod}.\n\nReview the payment screenshot and all company documents, then approve or decline the application. A screenshot is proof submitted by the vendor; verify the actual payment before approving.\n\nReview: ${baseUrl}/admin/vendors/${profile._id}` })),
      ], { session, ordered: true });
    });
    void emailService.flushEmailQueue();

    // Notify all admins about the new registration
    await notifyAdmins(
      admins.map((a) => a._id),
      {
        title: 'New Vendor Registration',
        message: `${companyName} submitted a registration and NPR 5,000 payment screenshot. Review payment and company documents before approval.`,
        type: NOTIFICATION_TYPES.NEW_VENDOR_REGISTRATION,
        relatedEntity: { entityType: 'VendorProfile', entityId: profile._id },
      }
    );

    await createAuditLog({
      userId: user._id,
      action: AUDIT_ACTIONS.VENDOR_REGISTERED,
      entityType: 'User',
      entityId: user._id,
      description: `New vendor ${companyName} registered with email ${email}`,
      ipAddress: req.ip,
    });

    return successResponse(
      res,
      'Registration successful. Your account is pending admin approval. You will be notified once approved.',
      { userId: user._id },
      201
    );
  } catch (err) {
    if (err.code === 11000) {
      return errorResponse(res, 'An account with this email already exists.', 409);
    }
    return errorResponse(res, err.statusCode === 400 ? err.message : 'Could not submit registration. Please try again.', err.statusCode || 500);
  } finally {
    if (session) await session.endSession();
  }
};

// @desc    Logout
// @route   POST /api/auth/logout
// @access  Protected
const logout = async (req, res) => {
  try {
    res.clearCookie('token', cookieOptions);

    if (req.user) {
      await createAuditLog({
        userId: req.user._id,
        action: AUDIT_ACTIONS.USER_LOGOUT,
        entityType: 'User',
        entityId: req.user._id,
        description: `${req.user.role} ${req.user.email} logged out`,
        ipAddress: req.ip,
      });
    }

    return successResponse(res, 'Logged out successfully.');
  } catch (err) {
    return errorResponse(res, 'Server error during logout.', 500);
  }
};

// @desc    Get current user info
// @route   GET /api/auth/me
// @access  Protected
const getMe = async (req, res) => {
  try {
    const user = req.user;
    let extra = {};

    if (user.role === 'VENDOR') {
      const vendorProfile = await VendorProfile.findOne({ userId: user._id });
      if (vendorProfile) {
        extra = {
          companyName: vendorProfile.companyName,
          approvalStatus: vendorProfile.approvalStatus,
          vendorProfileId: vendorProfile._id,
        };
      }
    }

    return successResponse(res, 'User fetched.', {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      status: user.status,
      lastLogin: user.lastLogin,
      ...extra,
    });
  } catch (err) {
    return errorResponse(res, 'Server error.', 500);
  }
};

module.exports = { adminLogin, vendorLogin, vendorRegister, logout, getMe };
