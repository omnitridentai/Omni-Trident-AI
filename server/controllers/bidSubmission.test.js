const { test } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const Bid = require('../models/Bid');
const Tender = require('../models/Tender');
const VendorProfile = require('../models/VendorProfile');
const User = require('../models/User');
const EmailJob = require('../models/EmailJob');
const notifications = require('../utils/notificationService');
const audit = require('../utils/auditLogger');
const { bidSubmittedEmail, createBidWithAdminEmails } = require('../utils/bidSubmission');

function setup(t, admins = [{ _id: 'admin-1', email: 'ADMIN@example.com' }]) {
  const previous = process.env.ADMIN_NOTIFICATION_EMAIL;
  process.env.ADMIN_NOTIFICATION_EMAIL = '';
  t.after(() => {
    if (previous === undefined) delete process.env.ADMIN_NOTIFICATION_EMAIL;
    else process.env.ADMIN_NOTIFICATION_EMAIL = previous;
  });
  const session = {};
  const tender = { _id: 'tender-1', title: 'Gloves', referenceNumber: 'HAMS-001', quantity: 10,
    status: 'OPEN', biddingEndDate: new Date(Date.now() + 86400000) };
  const profile = { companyName: 'Vendor Company', approvalStatus: 'APPROVED' };
  const req = { params: { tenderId: tender._id }, user: { _id: 'vendor-1', name: 'Vendor', email: 'vendor@example.com' },
    body: { unitPrice: 100, quantity: 10, deliveryTime: 5, validityPeriod: 30 }, ip: '127.0.0.1' };
  const res = { status(code) { this.statusCode = code; return this; }, json(body) { this.body = body; return this; } };
  t.mock.method(mongoose.connection, 'transaction', async (callback) => callback(session));
  t.mock.method(VendorProfile, 'findOne', async () => profile);
  t.mock.method(Tender, 'findById', async () => tender);
  t.mock.method(Bid, 'findOne', async () => null);
  const create = t.mock.method(Bid, 'create', async ([data], options) => {
    assert.equal(options.session, session);
    return [{ ...data, _id: 'bid-1' }];
  });
  t.mock.method(User, 'find', (filter) => {
    assert.deepEqual(filter, { role: 'ADMIN', status: 'ACTIVE' });
    return { select: () => ({ session: async (s) => { assert.equal(s, session); return admins; } }) };
  });
  const queue = t.mock.method(EmailJob, 'create', async (jobs, options) => {
    assert.equal(options.session, session); return jobs;
  });
  const notify = t.mock.method(notifications, 'notifyAdmins', async () => {});
  t.mock.method(notifications, 'createNotification', async () => {});
  t.mock.method(audit, 'createAuditLog', async () => {});
  delete require.cache[require.resolve('./bidController')];
  const controller = require('./bidController');
  return { req, res, tender, profile, create, queue, notify, controller };
}

test('successful bid queues private emails for active admins and configured inboxes in its transaction', async (t) => {
  const f = setup(t);
  process.env.ADMIN_NOTIFICATION_EMAIL = ' admin@example.com, review@example.com, REVIEW@example.com, ';
  await f.controller.submitBid(f.req, f.res);
  assert.equal(f.res.statusCode, 201);
  assert.equal(f.res.body.data.totalAmount, 1000);
  const jobs = f.queue.mock.calls[0].arguments[0];
  assert.deepEqual(jobs.map((j) => j.to), ['admin@example.com', 'review@example.com']);
  for (const job of jobs) {
    assert.match(job.subject, /New bid submitted: Gloves \(HAMS-001\)/);
    assert.match(job.text, /Vendor Company/);
    assert.match(job.text, /vendor@example.com/);
    assert.match(job.text, /Nepal time/);
    assert.match(job.text, /\/admin\/tenders\/tender-1/);
    assert.equal(job.from, undefined);
    assert.equal(job.replyTo, undefined);
    assert.ok(!job.text.includes('review@example.com'));
    assert.ok(!job.text.includes('1000'));
  }
  assert.equal(f.notify.mock.callCount(), 1);
});

test('configured review inbox receives email even with no active admin accounts', async (t) => {
  const f = setup(t, []);
  process.env.ADMIN_NOTIFICATION_EMAIL = 'review@example.com';
  await f.controller.submitBid(f.req, f.res);
  assert.equal(f.res.statusCode, 201);
  assert.equal(f.queue.mock.calls[0].arguments[0][0].to, 'review@example.com');
});

test('no configured inbox and no active admins still permits a valid bid without empty jobs', async (t) => {
  const f = setup(t, []);
  await f.controller.submitBid(f.req, f.res);
  assert.equal(f.res.statusCode, 201);
  assert.equal(f.queue.mock.callCount(), 0);
});

test('unapproved, closed, expired, invalid-price and duplicate submissions queue no admin email', async (t) => {
  for (const kind of ['unapproved', 'closed', 'expired', 'price', 'duplicate']) {
    const f = setup(t);
    if (kind === 'unapproved') f.profile.approvalStatus = 'PENDING';
    if (kind === 'closed') f.tender.status = 'CLOSED';
    if (kind === 'expired') f.tender.biddingEndDate = new Date(0);
    if (kind === 'price') f.req.body.unitPrice = 0;
    if (kind === 'duplicate') t.mock.method(Bid, 'findOne', async () => ({ _id: 'existing' }));
    await f.controller.submitBid(f.req, f.res);
    assert.ok(f.res.statusCode >= 400);
    assert.equal(f.create.mock.callCount(), 0);
    assert.equal(f.queue.mock.callCount(), 0);
    t.mock.restoreAll();
  }
});

test('duplicate-key race aborts bid creation before any email is queued', async (t) => {
  const f = setup(t);
  t.mock.method(Bid, 'create', async () => { throw Object.assign(new Error('Duplicate'), { code: 11000 }); });
  await f.controller.submitBid(f.req, f.res);
  assert.equal(f.res.statusCode, 400);
  assert.equal(f.queue.mock.callCount(), 0);
  assert.equal(f.notify.mock.callCount(), 0);
});

test('queue storage failure escapes the transaction so MongoDB rolls back the bid', async (t) => {
  const f = setup(t);
  t.mock.method(EmailJob, 'create', async () => { throw new Error('Queue unavailable'); });
  await assert.rejects(createBidWithAdminEmails({ submittedAt: new Date() }, f.tender, f.profile, f.req.user), /Queue unavailable/);
  assert.equal(f.notify.mock.callCount(), 0);
});

test('editing an existing bid does not queue a new-submission email', async (t) => {
  const f = setup(t);
  const bid = { _id: 'bid-1', tenderId: f.tender._id, vendorId: f.req.user._id,
    quantity: 10, unitPrice: 100, vat: 0, deliveryCharge: 0, save: async () => {} };
  t.mock.method(Bid, 'findById', async () => bid);
  f.req.params.id = bid._id;
  f.req.body.unitPrice = 125;
  await f.controller.updateBid(f.req, f.res);
  assert.equal(f.res.statusCode, 200);
  assert.equal(bid.totalAmount, 1250);
  assert.equal(f.queue.mock.callCount(), 0);
});

test('email formats submission in Nepal time with the configured admin link and no pricing or documents', (t) => {
  const previous = process.env.CLIENT_URL;
  process.env.CLIENT_URL = 'https://tender.hamsgroup.com.np/';
  t.after(() => { if (previous === undefined) delete process.env.CLIENT_URL; else process.env.CLIENT_URL = previous; });
  const email = bidSubmittedEmail('admin@example.com', {
    submittedAt: new Date('2026-12-20T06:15:00Z'), totalAmount: 98765, supportingDocument: { fileUrl: 'private.pdf' },
  }, { _id: 'tender-1', title: 'Gloves', referenceNumber: 'HAMS-001' },
  { companyName: 'Vendor Company' }, { name: 'Vendor', email: 'vendor@example.com' });
  assert.match(email.text, /20 December 2026 at 12:00/);
  assert.match(email.text, /https:\/\/tender.hamsgroup.com.np\/admin\/tenders\/tender-1/);
  assert.ok(!email.text.includes('98765'));
  assert.ok(!email.text.includes('private.pdf'));
});
