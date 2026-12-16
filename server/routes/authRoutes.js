const express = require('express');
const router = express.Router();
const { adminLogin, vendorLogin, vendorRegister, logout, getMe } = require('../controllers/authController');
const { protect, adminOnly } = require('../middleware/auth');
const { sendOtp, verifyOtp } = require('../controllers/emailVerificationController');
const { previewOnly, emailPreflight } = require('../controllers/emailPreflightController');

const { getFinanceAccount, saveFinanceAccount } = require('../controllers/financeAccountController');

router.get('/finance-account', ...adminOnly, getFinanceAccount);
router.put('/finance-account', ...adminOnly, saveFinanceAccount);
router.post('/admin/login', adminLogin);
router.post('/admin/email-preflight', previewOnly, ...adminOnly, emailPreflight);
router.post('/vendor/login', vendorLogin);
router.post('/vendor/register', vendorRegister);
router.post('/vendor/send-otp', sendOtp);
router.post('/vendor/verify-otp', verifyOtp);
router.get('/vendor/registration-config', (req, res) => res.json({ success: true, data: { amount: 5000, currency: 'NPR' } }));
router.post('/logout', protect, logout);
router.get('/me', protect, getMe);

module.exports = router;
