const mongoose = require('mongoose');

const schema = new mongoose.Schema({
  // Legacy metadata only; delivery uses the current server-side mail sender.
  from: String,
  replyTo: String,
  to: { type: String, required: true },
  subject: { type: String, required: true },
  text: { type: String, required: true },
  html: String,
  attempts: { type: Number, default: 0 },
  nextAttemptAt: { type: Date, default: Date.now, index: true },
  sentAt: Date,
  lastError: {
    code: String,
    responseCode: Number,
    command: String,
    attemptedAt: Date,
  },
}, { timestamps: true });

module.exports = mongoose.model('EmailJob', schema);
