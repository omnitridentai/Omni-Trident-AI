const mongoose = require('mongoose');
const Tender = require('../models/Tender');
const { TENDER_STATUS } = Tender;
const VendorProfile = require('../models/VendorProfile');
const User = require('../models/User');
const EmailJob = require('../models/EmailJob');

function publicationError(message, statusCode) {
  return Object.assign(new Error(message), { statusCode });
}

function tenderEmail(tender, vendor, admin) {
  const baseUrl = (process.env.CLIENT_URL || 'https://tender.hamsgroup.com.np').replace(/\/$/, '');
  const deadline = new Intl.DateTimeFormat('en-GB', {
    dateStyle: 'long', timeStyle: 'short', timeZone: 'Asia/Kathmandu',
  }).format(tender.biddingEndDate);
  return {
    from: `HAMS Hospital Procurement <${admin.email}>`,
    replyTo: admin.email,
    to: vendor.email,
    subject: `New HAMS tender: ${tender.title} (${tender.referenceNumber})`,
    text: `Dear ${vendor.name},\n\nHAMS Hospital has published a new tender.\n\nTitle: ${tender.title}\nReference: ${tender.referenceNumber}\nProduct: ${tender.productName}\nCategory: ${tender.category}\nQuantity: ${tender.quantity} ${tender.unit}\nBidding deadline: ${deadline} (Nepal time)\n\nView the tender and submit your bid:\n${baseUrl}/vendor/tenders/${tender._id}\n\nPlease sign in with your registered vendor account.\n\nHAMS Hospital Procurement`,
  };
}

// Commit publication and one private email per eligible vendor together.
// Reading the draft inside the transaction also prevents concurrent publishes
// from queuing the same announcement twice.
async function publishWithEmails(tenderId, admin) {
  return mongoose.connection.transaction(async (session) => {
    const tender = await Tender.findById(tenderId).session(session);
    if (!tender) throw publicationError('Tender not found.', 404);
    if (tender.status !== TENDER_STATUS.DRAFT) {
      throw publicationError('Only draft tenders can be published.', 400);
    }
    const now = new Date();
    if (tender.biddingEndDate <= now) {
      throw publicationError('Cannot publish tender: Bidding end date has already passed.', 400);
    }
    const profiles = await VendorProfile.find({ approvalStatus: 'APPROVED' })
      .select('userId').session(session);
    const vendors = await User.find({
      _id: { $in: profiles.map((profile) => profile.userId) }, role: 'VENDOR', status: 'ACTIVE',
    }).select('name email').session(session);
    tender.status = !tender.biddingStartDate || tender.biddingStartDate <= now
      ? TENDER_STATUS.OPEN : TENDER_STATUS.PUBLISHED;
    tender.publishedAt = now;
    await tender.save({ session });
    if (vendors.length) {
      await EmailJob.create(vendors.map((vendor) => tenderEmail(tender, vendor, admin)), { session });
    }
    return { tender, vendorIds: vendors.map((vendor) => vendor._id) };
  });
}

module.exports = { publishWithEmails, tenderEmail };
