import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isFinanceVerified, paymentReviewLabel } from './paymentReview.js';
import { homeForRole } from './authRoutes.js';

test('finance confirmation is separate from legacy admin payment verification', () => {
  assert.equal(isFinanceVerified({ status: 'VERIFIED', reviewedByRole: 'ADMIN', reviewedBy: 'admin' }), false);
  assert.equal(isFinanceVerified({ status: 'VERIFIED' }), false);
  assert.equal(isFinanceVerified({ status: 'VERIFIED', reviewedByRole: 'FINANCE', reviewedBy: 'finance' }), true);
  assert.equal(paymentReviewLabel({ method: 'BANKING', status: 'PENDING' }), 'Awaiting finance verification');
});
test('staff and vendor sessions have distinct landing routes', () => {
  assert.equal(homeForRole('FINANCE'), '/finance/payments');
  assert.equal(homeForRole('ADMIN'), '/admin/dashboard');
  assert.equal(homeForRole('VENDOR'), '/vendor/dashboard');
});
