const mongoose = require('mongoose');

const schema = new mongoose.Schema({
  email: { type: String, unique: true, required: true },
  codeHash: { type: String, required: true },
  attempts: { type: Number, default: 0 },
  sentAt: { type: Date, required: true },
  expiresAt: { type: Date, required: true, expires: 0 },
  verifiedAt: Date,
  proofHash: String,
});

module.exports = mongoose.model('EmailVerification', schema);
