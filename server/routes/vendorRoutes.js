const express = require('express');
const router = express.Router();
const {
  getVendors,
  getVendorById,
  updateVendorStatus,
  updateVendorProfile,
  getMyProfile,
} = require('../controllers/vendorController');
const { protect, authorize, adminOnly, vendorOnly } = require('../middleware/auth');
const { getVendorDocument } = require('../controllers/vendorDocumentController');
const { deleteVendor } = require('../controllers/vendorDeleteController');

const { listPayments, getPayment, reviewPayment } = require('../controllers/financeController');

// Payment-only access for finance; full vendor records remain admin-only.
router.get('/payments', protect, authorize('FINANCE'), listPayments);
router.get('/payments/:id', protect, authorize('FINANCE'), getPayment);
router.patch('/:id/payment-review', protect, authorize('FINANCE'), reviewPayment);

// Admin routes
router.get('/', ...adminOnly, getVendors);
router.get('/me', protect, authorize('VENDOR'), getMyProfile);
router.get('/:id/documents/:documentKey', protect, authorize('ADMIN', 'FINANCE', 'VENDOR'), getVendorDocument);
router.get('/:id', ...adminOnly, getVendorById);
router.patch('/:id/status', ...adminOnly, updateVendorStatus);
router.delete('/:id', ...adminOnly, deleteVendor);
router.put('/:id', protect, authorize('ADMIN', 'VENDOR'), updateVendorProfile);

module.exports = router;
