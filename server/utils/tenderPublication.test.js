const { test } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const Tender = require('../models/Tender');
const VendorProfile = require('../models/VendorProfile');
const User = require('../models/User');
const EmailJob = require('../models/EmailJob');
const { publishWithEmails, tenderEmail } = require('./tenderPublication');

const admin = { email: 'hamsadmin@gmail.com' };
const fixture = () => ({
  _id: 'tender-id', title: 'Surgical Gloves', referenceNumber: 'HAMS-001',
  productName: 'Gloves', category: 'Surgical Supplies', quantity: 100, unit: 'Box',
  status: 'DRAFT', biddingEndDate: new Date(Date.now() + 86400000),
  save: async () => {},
});
function setup(t, tender, vendors = []) {
  const session = {};
  t.mock.method(mongoose.connection, 'transaction', async (callback) => callback(session));
  t.mock.method(Tender, 'findById', () => ({ session: async (s) => { assert.equal(s, session); return tender; } }));
  const profiles = t.mock.method(VendorProfile, 'find', (filter) => {
    assert.deepEqual(filter, { approvalStatus: 'APPROVED' });
    return { select: () => ({ session: async () => [{ userId: 'vendor-1' }, { userId: 'vendor-2' }] }) };
  });
  t.mock.method(User, 'find', (filter) => {
    assert.deepEqual(filter, { _id: { $in: ['vendor-1', 'vendor-2'] }, role: 'VENDOR', status: 'ACTIVE' });
    return { select: () => ({ session: async () => vendors }) };
  });
  const queue = t.mock.method(EmailJob, 'create', async (jobs, options) => {
    assert.equal(options.session, session); return jobs;
  });
  return { session, queue, profiles };
}

test('publishing queues a private email for every active approved vendor in the same transaction', async (t) => {
  const tender = fixture();
  const vendors = [{ _id: 'vendor-1', name: 'One', email: 'one@example.com' }, { _id: 'vendor-2', name: 'Two', email: 'two@example.com' }];
  const { session, queue } = setup(t, tender, vendors);
  const save = t.mock.method(tender, 'save', async (options) => assert.equal(options.session, session));
  const result = await publishWithEmails(tender._id, admin);
  assert.equal(result.tender.status, 'OPEN');
  assert.ok(result.tender.publishedAt instanceof Date);
  assert.equal(save.mock.callCount(), 1);
  const jobs = queue.mock.calls[0].arguments[0];
  assert.deepEqual(jobs.map((job) => job.to), vendors.map((vendor) => vendor.email));
  assert.deepEqual(result.vendorIds, ['vendor-1', 'vendor-2']);
  for (const job of jobs) {
    assert.equal(job.from, 'HAMS Hospital Procurement <hamsadmin@gmail.com>');
    assert.equal(job.replyTo, admin.email);
    assert.match(job.text, /\/vendor\/tenders\/tender-id/);
    assert.match(job.text, /Nepal time/);
  }
  assert.ok(!jobs[0].text.includes(vendors[1].email));
});

test('scheduled tender is published and no vendors is a valid empty mailing list', async (t) => {
  const tender = fixture(); tender.biddingStartDate = new Date(Date.now() + 3600000);
  const { queue } = setup(t, tender);
  const result = await publishWithEmails(tender._id, admin);
  assert.equal(result.tender.status, 'PUBLISHED');
  assert.equal(queue.mock.callCount(), 0);
});

test('repeat publication and expired tenders cannot queue announcements', async (t) => {
  for (const tender of [{ ...fixture(), status: 'OPEN' }, { ...fixture(), biddingEndDate: new Date(0) }]) {
    const { queue, profiles } = setup(t, tender);
    await assert.rejects(publishWithEmails(tender._id, admin), { statusCode: 400 });
    assert.equal(queue.mock.callCount(), 0);
    assert.equal(profiles.mock.callCount(), 0);
    t.mock.restoreAll();
  }
});

test('missing tender cannot publish', async (t) => {
  setup(t, null);
  await assert.rejects(publishWithEmails('missing', admin), { statusCode: 404 });
});

test('queue failure propagates out of the transaction so publication rolls back', async (t) => {
  const tender = fixture();
  setup(t, tender, [{ _id: 'vendor-1', name: 'One', email: 'one@example.com' }]);
  t.mock.method(EmailJob, 'create', async () => { throw new Error('Queue unavailable'); });
  await assert.rejects(publishWithEmails(tender._id, admin), /Queue unavailable/);
});

test('email includes the Nepal deadline and configured portal URL', (t) => {
  const before = process.env.CLIENT_URL;
  process.env.CLIENT_URL = 'https://tender.hamsgroup.com.np/';
  t.after(() => { if (before === undefined) delete process.env.CLIENT_URL; else process.env.CLIENT_URL = before; });
  const tender = fixture(); tender.biddingEndDate = new Date('2026-12-20T06:15:00Z');
  const email = tenderEmail(tender, { name: 'Vendor', email: 'vendor@example.com' }, admin);
  assert.match(email.text, /20 December 2026 at 12:00/);
  assert.match(email.text, /https:\/\/tender.hamsgroup.com.np\/vendor\/tenders\/tender-id/);
});
