const mongoose = require('mongoose');
const schema = new mongoose.Schema({
  _id: String,
  count: { type: Number, default: 0 },
  expiresAt: { type: Date, expires: 0 },
});
module.exports = mongoose.model('OtpRateLimit', schema);
