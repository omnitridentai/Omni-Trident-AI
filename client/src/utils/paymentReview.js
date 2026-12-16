export const isFinanceVerified = (payment) => Boolean(
  payment?.status === 'VERIFIED' && payment.reviewedByRole === 'FINANCE' && payment.reviewedBy
);
export const paymentReviewLabel = (payment) => {
  if (!payment?.method) return 'No payment required (legacy registration)';
  return isFinanceVerified(payment) ? 'Verified by finance' : 'Awaiting finance verification';
};
