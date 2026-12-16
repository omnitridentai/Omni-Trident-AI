const isFinanceVerified = (payment) => Boolean(
  payment?.status === 'VERIFIED' && payment.reviewedByRole === 'FINANCE' && payment.reviewedBy
);

// Finance receives only vendor identity and payment details, never company documents.
// Select leaf fields: including the payment parent would also load binary proof data.
const PAYMENT_FIELDS = [
  'companyName', 'contactPerson', 'email', 'registrationNumber', 'approvalStatus', 'createdAt', '__v',
  'payment.method', 'payment.amount', 'payment.currency', 'payment.status',
  'payment.screenshot.name', 'payment.screenshot.contentType', 'payment.screenshot.size',
  'payment.submittedAt', 'payment.reviewedAt', 'payment.reviewedBy', 'payment.reviewedByRole',
  'payment.reviewerName', 'payment.reviewerEmail', 'payment.remark',
].join(' ');
module.exports = { isFinanceVerified, PAYMENT_FIELDS };
