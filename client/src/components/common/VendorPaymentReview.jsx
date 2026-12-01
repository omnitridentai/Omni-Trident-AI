import { useEffect, useState } from "react";
import { vendorAPI } from "../../services/api";
import { Download } from "./VendorCompanyDocuments";
import { getErrorMessage } from "../../utils/helpers";
import toast from "react-hot-toast";
import FieldTable from "./FieldTable";

export default function VendorPaymentReview({ vendor, onUpdated }) {
  const [reviewed, setReviewed] = useState(false);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [preview, setPreview] = useState("");
  const [previewError, setPreviewError] = useState("");
  const screenshot = vendor.payment?.screenshot;
  useEffect(() => {
    let active = true;
    let url;
    if (screenshot?.size)
      vendorAPI
        .getDocument(vendor._id, "payment-screenshot")
        .then((res) => {
          if (!active) return;
          url = URL.createObjectURL(res.data);
          setPreview(url);
        })
        .catch(() => {
          if (active)
            setPreviewError(
              "Could not load payment screenshot. Use the download link to try again.",
            );
        });
    return () => {
      active = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [vendor._id, screenshot?.size]);
  const decide = async (status) => {
    setBusy(true);
    try {
      const res = await vendorAPI.updateStatus(vendor._id, {
        status,
        paymentReviewed: reviewed,
        rejectionReason: reason.trim(),
      });
      onUpdated(res.data.data);
      toast.success(
        status === "APPROVED"
          ? "Vendor approved. Approval email queued."
          : "Vendor declined. Decision email queued.",
      );
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };
  const methods = {
    ESEWA: "eSewa",
    CONNECT_IPS: "ConnectIPS / Nabil CorporatePay",
    BANKING: "Banking / SBI Fonepay",
  };
  return (
    <section className="card mt-6">
      <h2 className="font-semibold text-gray-900">
        Payment &amp; registration review
      </h2>
      {vendor.payment?.method ? (
        <>
          <FieldTable
            title="Registration payment"
            rows={[
              [
                "Payment method",
                methods[vendor.payment.method] || vendor.payment.method,
              ],
              [
                "Expected payment",
                vendor.payment.amount != null
                  ? `NPR ${vendor.payment.amount.toLocaleString()}`
                  : null,
              ],
              [
                "Payment review",
                vendor.payment.status === "PENDING"
                  ? "Awaiting review"
                  : vendor.payment.status,
              ],
            ]}
          />
          <div className="mt-4">
            <Download
              vendorId={vendor._id}
              documentKey="payment-screenshot"
              file={screenshot}
            />
          </div>
          {preview && (
            <img
              src={preview}
              alt="Vendor submitted payment screenshot"
              className="max-h-[480px] max-w-full object-contain mt-4 border rounded-lg"
            />
          )}
          {previewError && (
            <p role="alert" className="form-error">
              {previewError}
            </p>
          )}
          <p className="text-sm text-amber-800 bg-amber-50 rounded-lg p-3 mt-4">
            Check the hospital's actual payment records against this screenshot
            and review the company certificates and audit reports before
            approving.
          </p>
        </>
      ) : (
        <p className="text-sm text-gray-500 mt-3">
          This vendor registered before payment screenshots were required.
        </p>
      )}
      {vendor.approvalStatus === "PENDING" && (
        <div className="mt-5 pt-5 border-t border-gray-100 space-y-4">
          <label className="flex gap-2 text-sm text-gray-700">
            <input
              type="checkbox"
              className="mt-1 rounded"
              checked={reviewed}
              onChange={(e) => setReviewed(e.target.checked)}
            />
            I have reviewed the company documents
            {vendor.payment?.method
              ? " and verified the payment against hospital records"
              : ""}
            .
          </label>
          <div>
            <label htmlFor="decline-reason" className="form-label">
              Reason for declining (required to decline)
            </label>
            <textarea
              id="decline-reason"
              rows={3}
              className="form-input"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Explain what could not be approved…"
            />
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              className="btn-success"
              disabled={busy || !reviewed}
              onClick={() => decide("APPROVED")}
            >
              {busy ? "Saving…" : "Approve vendor"}
            </button>
            <button
              type="button"
              className="btn-danger"
              disabled={busy || !reason.trim()}
              onClick={() => decide("REJECTED")}
            >
              Decline vendor
            </button>
          </div>
          <p className="text-xs text-gray-500">
            The vendor will receive your decision by email. Declining deletes
            uploaded company certificates and audit reports; the payment record
            is retained.
          </p>
        </div>
      )}
    </section>
  );
}
