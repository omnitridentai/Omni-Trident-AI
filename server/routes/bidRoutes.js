const express = require('express');
const router = express.Router();
const { getMyBids, updateBid, getBidById } = require('../controllers/bidController');
const { protect, authorize } = require('../middleware/auth');

router.get('/my', protect, authorize('VENDOR'), getMyBids);
router.get('/:id', protect, authorize('ADMIN', 'VENDOR'), getBidById);
router.put('/:id', protect, authorize('VENDOR'), updateBid);

module.exports = router;
