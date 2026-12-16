const express = require('express');
const router = express.Router();
const {
  createTender,
  getTenders,
  getTenderById,
  updateTender,
  publishTender,
  closeTender,
  cancelTender,
  deleteTender,
  getAdminStats,
  getVendorStats,
  getRecentActivity,
} = require('../controllers/tenderController');
const { submitBid, getBidsForTender } = require('../controllers/bidController');
const { awardTender, getAward } = require('../controllers/awardController');
const { protect, authorize, adminOnly, vendorOnly } = require('../middleware/auth');

// Stats routes
router.get('/stats', ...adminOnly, getAdminStats);
router.get('/vendor-stats', protect, authorize('VENDOR'), getVendorStats);
router.get('/activity', ...adminOnly, getRecentActivity);

// Tender CRUD
router.get('/', protect, authorize('ADMIN', 'VENDOR'), getTenders);
router.post('/', ...adminOnly, createTender);
router.get('/:id', protect, authorize('ADMIN', 'VENDOR'), getTenderById);
router.put('/:id', ...adminOnly, updateTender);
router.delete('/:id', ...adminOnly, deleteTender);

// Tender status actions
router.patch('/:id/publish', ...adminOnly, publishTender);
router.patch('/:id/close', ...adminOnly, closeTender);
router.patch('/:id/cancel', ...adminOnly, cancelTender);

// Bid routes (nested under tender)
router.post('/:tenderId/bids', protect, authorize('VENDOR'), submitBid);
router.get('/:tenderId/bids', protect, authorize('ADMIN', 'VENDOR'), getBidsForTender);

// Award routes (nested under tender)
router.post('/:tenderId/award', ...adminOnly, awardTender);
router.get('/:tenderId/award', protect, authorize('ADMIN', 'VENDOR'), getAward);

module.exports = router;
