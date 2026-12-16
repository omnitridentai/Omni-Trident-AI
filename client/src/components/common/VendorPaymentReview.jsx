import { useEffect, useState } from 'react';
import { vendorAPI } from '../../services/api';
import { Download } from './VendorCompanyDocuments';
import { getErrorMessage, formatDateTime } from '../../utils/helpers';
import { isFinanceVerified, paymentReviewLabel } from '../../utils/paymentReview';
import toast from 'react-hot-toast';
import FieldTable from './FieldTable';
import DocumentPreview from './DocumentPreview';

export default function VendorPaymentReview({ vendor, onUpdated, finance = false }) {
  const [reviewed, setReviewed] = useState(false);
  const [reason, setReason] = useState('');
  const [verified, setVerified] = useState(isFinanceVerified(vendor.payment));
  const [remark, setRemark] = useState(vendor.payment?.remark || '');
  const [busy, setBusy] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [preview, setPreview] = useState('');
  const [previewError, setPreviewError] = useState('');
  const screenshot = vendor.payment?.screenshot;
  const paymentVerified = isFinanceVerified(vendor.payment);
  useEffect(() => {
    setVerified(isFinanceVerified(vendor.payment));
    setRemark(vendor.payment?.remark || '');
    setReviewed(false);
  }, [vendor]);
  useEffect(() => {
    let active = true;
    let url;
    setPreview('');
    setPreviewError('');
    if (screenshot?.size) vendorAPI.getDocument(vendor._id, 'payment-screenshot')
      .then((res) => {
        if (!active) return;
        url = URL.createObjectURL(res.data);
        setPreview(url);
      }).catch(() => {
        if (active) setPreviewError('Could not load payment proof. Use the download link to try again.');
      });
    return () => { active = false; if (url) URL.revokeObjectURL(url); };
  }, [vendor._id, screenshot?.size]);
  const refresh = async () => {
    setRefreshing(true);
    try {
      const res = await (finance ? vendorAPI.getPayment(vendor._id) : vendorAPI.getById(vendor._id));
      onUpdated(res.data.data);
    } catch (err) { toast.error(getErrorMessage(err)); }
    finally { setRefreshing(false); }
  };
  const saveFinance = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await vendorAPI.reviewPayment(vendor._id, { verified, remark: remark.trim(), reviewVersion: vendor.__v });
      onUpdated(res.data.data);
      toast.success('Finance payment review saved.');
    } catch (err) { toast.error(getErrorMessage(err)); }
    finally { setBusy(false); }
  };
  const decide = async (status) => {
    setBusy(true);
    try {
      const res = await vendorAPI.updateStatus(vendor._id, { status, documentsReviewed: reviewed, rejectionReason: reason.trim() });
      onUpdated(res.data.data);
      toast.success(status === 'APPROVED' ? 'Vendor approved. Approval email queued.' : 'Vendor declined. Decision email queued.');
    } catch (err) { toast.error(getErrorMessage(err)); }
    finally { setBusy(false); }
  };
  const methods = { ESEWA: 'eSewa', CONNECT_IPS: 'ConnectIPS / Nabil CorporatePay', BANKING: 'Banking / SBI Fonepay' };
  return <section className="card mt-6">
    <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
      <h2 className="font-semibold text-gray-900">{finance ? 'Payment review' : 'Payment status & registration decision'}</h2>
      <button type="button" className="btn-secondary text-sm" disabled={busy || refreshing} onClick={refresh}>{refreshing ? 'Refreshing…' : 'Refresh status'}</button>
    </div>
    {vendor.payment?.method ? <>
      <div role="status" className={`rounded-lg p-4 mb-4 ${paymentVerified ? 'bg-emerald-50 text-emerald-900' : 'bg-amber-50 text-amber-900'}`}>
        <strong>{paymentReviewLabel(vendor.payment)}</strong>
        {!finance && !paymentVerified && <p className="mt-1 text-sm">Finance must verify payment before you can approve this registration.</p>}
      </div>
      <FieldTable title="Registration payment" rows={[
        ['Payment method', methods[vendor.payment.method] || vendor.payment.method],
        ['Expected payment', vendor.payment.amount != null ? `NPR ${vendor.payment.amount.toLocaleString()}` : null],
        ['Finance verification', paymentReviewLabel(vendor.payment)],
        ['Reviewed by', vendor.payment.reviewerName || (vendor.payment.reviewedByRole === 'FINANCE' ? vendor.payment.reviewerEmail : null)],
        ['Reviewer email', vendor.payment.reviewerEmail],
        ['Last finance review', vendor.payment.reviewedByRole === 'FINANCE' ? formatDateTime(vendor.payment.reviewedAt) : null],
        ['Finance remark', vendor.payment.remark || 'No remark'],
      ]} />
      <div className="mt-4"><Download vendorId={vendor._id} documentKey="payment-screenshot" file={screenshot} /></div>
      {preview && <DocumentPreview url={preview} name={screenshot.name} contentType={screenshot.contentType} inline />}
      {previewError && <p role="alert" className="form-error">{previewError}</p>}
    </> : <p className="text-sm text-gray-500">This vendor registered before payment proof was required.</p>}
    {finance && vendor.payment?.method && ['PENDING', 'SUSPENDED'].includes(vendor.approvalStatus) &&
      <form onSubmit={saveFinance} className="mt-5 pt-5 border-t border-gray-100 space-y-4">
        <p className="text-sm text-gray-600">Compare the submitted payment proof with hospital records. Saving this review updates payment status; the main admin makes the registration decision.</p>
        <label className="flex gap-2 text-sm text-gray-700">
          <input type="checkbox" className="mt-1 rounded" checked={verified} disabled={busy || refreshing || !screenshot?.size} onChange={(e) => setVerified(e.target.checked)} />
          I have verified payment against hospital records.
        </label>
        <div><label htmlFor="finance-remark" className="form-label">Remark (optional)</label>
          <textarea id="finance-remark" rows={3} maxLength={2000} className="form-input" value={remark} disabled={busy || refreshing} onChange={(e) => setRemark(e.target.value)} placeholder="Add a payment review remark for the main admin…" />
          <p className="text-xs text-gray-500 mt-1">Visible to the main admin. Leave the checkbox unchecked to save as awaiting verification.</p>
        </div>
        <button className="btn-primary" disabled={busy || refreshing}>{busy ? 'Saving…' : 'Save payment review'}</button>
      </form>}
    {finance && !['PENDING', 'SUSPENDED'].includes(vendor.approvalStatus) && <p className="text-sm text-gray-500 mt-5">Payment review is locked because the registration decision has been made.</p>}
    {!finance && vendor.approvalStatus === 'PENDING' &&
      <div className="mt-5 pt-5 border-t border-gray-100 space-y-4">
        <label className="flex gap-2 text-sm text-gray-700">
          <input type="checkbox" className="mt-1 rounded" checked={reviewed} disabled={busy || refreshing} onChange={(e) => setReviewed(e.target.checked)} />
          I have reviewed the company information and documents.
        </label>
        <div><label htmlFor="decline-reason" className="form-label">Reason for declining (required to decline)</label>
          <textarea id="decline-reason" rows={3} className="form-input" value={reason} disabled={busy || refreshing} onChange={(e) => setReason(e.target.value)} placeholder="Explain what could not be approved…" />
        </div>
        <div className="flex flex-wrap gap-3">
          <button type="button" className="btn-success" disabled={busy || refreshing || !reviewed || (Boolean(vendor.payment?.method) && !paymentVerified)} onClick={() => decide('APPROVED')}>{busy ? 'Saving…' : 'Approve vendor'}</button>
          <button type="button" className="btn-danger" disabled={busy || refreshing || !reason.trim()} onClick={() => decide('REJECTED')}>Decline vendor</button>
        </div>
        <p className="text-xs text-gray-500">The vendor receives the registration decision by email. Declining deletes company certificates and audit reports; the finance review and payment proof are retained.</p>
      </div>}
  </section>;
}
