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

// Admin routes
router.get('/', ...adminOnly, getVendors);
router.get('/me', protect, authorize('VENDOR'), getMyProfile);
router.get('/:id/documents/:documentKey', protect, authorize('ADMIN', 'VENDOR'), getVendorDocument);
router.get('/:id', ...adminOnly, getVendorById);
router.patch('/:id/status', ...adminOnly, updateVendorStatus);
router.delete('/:id', ...adminOnly, deleteVendor);
router.put('/:id', protect, updateVendorProfile);

module.exports = router;
