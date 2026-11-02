const express = require('express');
const router = express.Router();
const { adminLogin, vendorLogin, vendorRegister, logout, getMe } = require('../controllers/authController');
const { protect } = require('../middleware/auth');
const { sendOtp, verifyOtp } = require('../controllers/emailVerificationController');

router.post('/admin/login', adminLogin);
router.post('/vendor/login', vendorLogin);
router.post('/vendor/register', vendorRegister);
router.post('/vendor/send-otp', sendOtp);
router.post('/vendor/verify-otp', verifyOtp);
router.get('/vendor/registration-config', (req, res) => res.json({ success: true, data: { amount: 5000, currency: 'NPR' } }));
router.post('/logout', protect, logout);
router.get('/me', protect, getMe);

module.exports = router;
