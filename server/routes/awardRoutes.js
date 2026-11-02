const express = require('express');
const router = express.Router();
const { getAllAwards } = require('../controllers/awardController');
const { adminOnly } = require('../middleware/auth');

router.get('/', ...adminOnly, getAllAwards);

module.exports = router;
