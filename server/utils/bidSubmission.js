const mongoose = require('mongoose');
const Bid = require('../models/Bid');
const User = require('../models/User');
const EmailJob = require('../models/EmailJob');

function bidSubmittedEmail(to, bid, tender, vendorProfile, vendor) {
  const baseUrl = (process.env.CLIENT_URL || 'https://tender.hamsgroup.com.np').replace(/\/$/, '');
  const submittedAt = new Intl.DateTimeFormat('en-GB', {
    dateStyle: 'long', timeStyle: 'short', timeZone: 'Asia/Kathmandu',
  }).format(bid.submittedAt);
  return {
    to,
    subject: `New bid submitted: ${tender.title} (${tender.referenceNumber})`,
    text: `A vendor has submitted a bid for a HAMS tender.\n\nCompany: ${vendorProfile.companyName}\nVendor: ${vendor.name}\nVendor email: ${vendor.email}\nTender: ${tender.title}\nReference: ${tender.referenceNumber}\nSubmitted: ${submittedAt} (Nepal time)\n\nReview the bid:\n${baseUrl}/admin/tenders/${tender._id}\n\nPlease sign in with your admin account to view pricing and documents.\n\nHAMS Hospital Procurement`,
  };
}

async function createBidWithAdminEmails(bidData, tender, vendorProfile, vendor) {
  // A committed bid must have its email jobs too. SMTP runs later through the
  // existing retry worker, so a provider outage cannot undo a submitted bid.
  return mongoose.connection.transaction(async (session) => {
    const [bid] = await Bid.create([bidData], { session });
    const admins = await User.find({ role: 'ADMIN', status: 'ACTIVE' })
      .select('_id email').session(session);
    const recipients = [...new Set([
      ...admins.map((admin) => admin.email),
      ...(process.env.ADMIN_NOTIFICATION_EMAIL || '').split(','),
    ].map((email) => (email || '').trim().toLowerCase()).filter(Boolean))];
    if (recipients.length) {
      await EmailJob.create(recipients.map((to) =>
        bidSubmittedEmail(to, bid, tender, vendorProfile, vendor)), { session });
    }
    return { bid, admins };
  });
}

module.exports = { createBidWithAdminEmails, bidSubmittedEmail };
