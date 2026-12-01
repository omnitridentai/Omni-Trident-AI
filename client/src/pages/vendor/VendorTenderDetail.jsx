import { useState, useEffect, useCallback } from "react";
import { useParams, Link } from "react-router-dom";
import { tenderAPI, bidAPI } from "../../services/api";
import StatusBadge from "../../components/common/StatusBadge";
import CountdownTimer from "../../components/common/CountdownTimer";
import Modal from "../../components/common/Modal";
import LoadingSpinner, {
  PageLoader,
} from "../../components/common/LoadingSpinner";
import {
  formatDate,
  formatDateTime,
  formatCurrency,
  getErrorMessage,
} from "../../utils/helpers";
import toast from "react-hot-toast";
import {
  ArrowLeftIcon,
  CheckCircleIcon,
  PencilSquareIcon,
} from "@heroicons/react/24/outline";
import { useForm } from "../../hooks/useForm";

// Form field wrapper - defined outside to prevent re-creation
const FormField = ({ label, name, required = true, error, children }) => (
  <div>
    <label htmlFor={name} className="form-label">
      {label}
      {required && <span className="text-red-500 ml-0.5">*</span>}
    </label>
    {children}
    {error && <p className="form-error">{error}</p>}
  </div>
);

const BidForm = ({ tender, existingBid, onSuccess, onClose }) => {
  const isEdit = !!existingBid;
  const [saving, setSaving] = useState(false);
  const [confirmed, setConfirmed] = useState(false);

  const {
    values: form,
    errors,
    handleChange,
    setMultipleErrors,
  } = useForm({
    unitPrice: existingBid?.unitPrice || "",
    quantity: existingBid?.quantity || tender.quantity,
    vat: existingBid?.vat || 0,
    deliveryCharge: existingBid?.deliveryCharge || 0,
    deliveryTime: existingBid?.deliveryTime || "",
    productBrand: existingBid?.productBrand || "",
    warranty: existingBid?.warranty || "",
    paymentTerms: existingBid?.paymentTerms || "",
    validityPeriod: existingBid?.validityPeriod || 30,
    remarks: existingBid?.remarks || "",
  });

  const subtotal = (Number(form.unitPrice) || 0) * (Number(form.quantity) || 0);
  const totalAmount =
    subtotal + (Number(form.vat) || 0) + (Number(form.deliveryCharge) || 0);

  const validate = () => {
    const e = {};
    if (!form.unitPrice || Number(form.unitPrice) <= 0)
      e.unitPrice = "Unit price is required.";
    if (!form.deliveryTime || Number(form.deliveryTime) < 1)
      e.deliveryTime = "Delivery time is required.";
    if (!form.validityPeriod || Number(form.validityPeriod) < 1)
      e.validityPeriod = "Validity period is required.";
    setMultipleErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    setSaving(true);
    try {
      if (isEdit) {
        await bidAPI.update(existingBid._id, {
          ...form,
          subtotal,
          totalAmount,
        });
        toast.success("Bid updated successfully.");
      } else {
        await bidAPI.submit(tender._id, { ...form, subtotal, totalAmount });
        toast.success("Bid submitted successfully.");
      }
      onSuccess();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  if (confirmed) {
    return (
      <div className="p-6">
        <div className="bg-blue-50 rounded-xl p-4 mb-5">
          <h3 className="text-sm font-semibold text-gray-900 mb-3">
            Confirm Your Bid
          </h3>
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-gray-500">Unit Price</dt>
              <dd className="font-medium">
                {formatCurrency(form.unitPrice, tender.currency)}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-gray-500">Quantity</dt>
              <dd className="font-medium">
                {form.quantity} {tender.unit}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-gray-500">Subtotal</dt>
              <dd className="font-medium">
                {formatCurrency(subtotal, tender.currency)}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-gray-500">VAT / Tax</dt>
              <dd className="font-medium">
                {formatCurrency(form.vat, tender.currency)}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-gray-500">Delivery Charge</dt>
              <dd className="font-medium">
                {formatCurrency(form.deliveryCharge, tender.currency)}
              </dd>
            </div>
            <div className="flex justify-between border-t border-gray-200 pt-2 mt-2">
              <dt className="font-semibold text-gray-900">Total Amount</dt>
              <dd className="font-bold text-emerald-700 text-base">
                {formatCurrency(totalAmount, tender.currency)}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-gray-500">Delivery Time</dt>
              <dd className="font-medium">{form.deliveryTime} days</dd>
            </div>
          </dl>
        </div>
        <p className="text-xs text-gray-500 mb-5 bg-yellow-50 p-3 rounded-lg border border-yellow-100">
          Please confirm that the information and pricing submitted are correct.
          You may not be able to modify this bid after the tender closes.
        </p>
        <div className="flex gap-3">
          <button
            className="btn-secondary flex-1"
            onClick={() => setConfirmed(false)}
          >
            Edit bid
          </button>
          <button
            className="btn-primary flex-1"
            onClick={handleSubmit}
            disabled={saving}
          >
            {saving ? (
              <LoadingSpinner size="sm" />
            ) : (
              `${isEdit ? "Update" : "Submit"} Bid`
            )}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <FormField
          label={`Unit Price (${tender.currency})`}
          name="unitPrice"
          error={errors.unitPrice}
        >
          <input
            id="unitPrice"
            name="unitPrice"
            type="number"
            min="0"
            step="0.01"
            className={`form-input ${errors.unitPrice ? "border-red-400" : ""}`}
            value={form.unitPrice}
            onChange={handleChange}
            placeholder="e.g. 150"
          />
        </FormField>
        <FormField label="Quantity" name="quantity" error={errors.quantity}>
          <input
            id="quantity"
            name="quantity"
            type="number"
            min="1"
            className="form-input"
            value={form.quantity}
            onChange={handleChange}
          />
        </FormField>
        <FormField
          label={`VAT / Tax (${tender.currency})`}
          name="vat"
          required={false}
          error={errors.vat}
        >
          <input
            id="vat"
            name="vat"
            type="number"
            min="0"
            className="form-input"
            value={form.vat}
            onChange={handleChange}
          />
        </FormField>
        <FormField
          label={`Delivery Charge (${tender.currency})`}
          name="deliveryCharge"
          required={false}
          error={errors.deliveryCharge}
        >
          <input
            id="deliveryCharge"
            name="deliveryCharge"
            type="number"
            min="0"
            className="form-input"
            value={form.deliveryCharge}
            onChange={handleChange}
          />
        </FormField>
      </div>
      {/* Auto-calculated total */}
      <div className="bg-emerald-50 rounded-lg p-3 text-sm">
        <div className="flex justify-between text-gray-600 mb-1">
          <span>
            Subtotal ({form.unitPrice || 0} × {form.quantity})
          </span>
          <span className="font-medium">
            {formatCurrency(subtotal, tender.currency)}
          </span>
        </div>
        <div className="flex justify-between text-gray-600 mb-1">
          <span>VAT</span>
          <span className="font-medium">
            {formatCurrency(form.vat, tender.currency)}
          </span>
        </div>
        <div className="flex justify-between text-gray-600 mb-1">
          <span>Delivery</span>
          <span className="font-medium">
            {formatCurrency(form.deliveryCharge, tender.currency)}
          </span>
        </div>
        <div className="flex justify-between font-semibold text-emerald-800 border-t border-emerald-200 pt-2">
          <span>Total</span>
          <span className="text-base">
            {formatCurrency(totalAmount, tender.currency)}
          </span>
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <FormField
          label="Delivery Time (days)"
          name="deliveryTime"
          error={errors.deliveryTime}
        >
          <input
            id="deliveryTime"
            name="deliveryTime"
            type="number"
            min="1"
            className={`form-input ${errors.deliveryTime ? "border-red-400" : ""}`}
            value={form.deliveryTime}
            onChange={handleChange}
            placeholder="e.g. 7"
          />
        </FormField>
        <FormField
          label="Bid Validity (days)"
          name="validityPeriod"
          error={errors.validityPeriod}
        >
          <input
            id="validityPeriod"
            name="validityPeriod"
            type="number"
            min="1"
            className={`form-input ${errors.validityPeriod ? "border-red-400" : ""}`}
            value={form.validityPeriod}
            onChange={handleChange}
          />
        </FormField>
        <FormField
          label="Product / Brand Offered"
          name="productBrand"
          required={false}
          error={errors.productBrand}
        >
          <input
            id="productBrand"
            name="productBrand"
            className="form-input"
            value={form.productBrand}
            onChange={handleChange}
            placeholder="Brand name"
          />
        </FormField>
        <FormField
          label="Warranty"
          name="warranty"
          required={false}
          error={errors.warranty}
        >
          <input
            id="warranty"
            name="warranty"
            className="form-input"
            value={form.warranty}
            onChange={handleChange}
            placeholder="e.g. 2 years"
          />
        </FormField>
        <div className="sm:col-span-2">
          <FormField
            label="Payment Terms"
            name="paymentTerms"
            required={false}
            error={errors.paymentTerms}
          >
            <input
              id="paymentTerms"
              name="paymentTerms"
              className="form-input"
              value={form.paymentTerms}
              onChange={handleChange}
              placeholder="e.g. Net 30 days"
            />
          </FormField>
        </div>
        <div className="sm:col-span-2">
          <FormField
            label="Remarks"
            name="remarks"
            required={false}
            error={errors.remarks}
          >
            <textarea
              id="remarks"
              name="remarks"
              rows={2}
              className="form-input"
              value={form.remarks}
              onChange={handleChange}
              placeholder="Any additional notes..."
            />
          </FormField>
        </div>
      </div>
      <div className="flex gap-3 pt-2">
        <button className="btn-secondary flex-1" onClick={onClose}>
          Cancel
        </button>
        <button
          className="btn-primary flex-1"
          onClick={() => {
            if (validate()) setConfirmed(true);
          }}
        >
          Review & confirm
        </button>
      </div>
    </div>
  );
};

// ─── Main Component ────────────────────────────────────────────────────────────
const VendorTenderDetail = () => {
  const { id } = useParams();
  const [tender, setTender] = useState(null);
  const [myBid, setMyBid] = useState(null);
  const [loading, setLoading] = useState(true);
  const [bidModalOpen, setBidModalOpen] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await tenderAPI.getById(id);
      setTender(res.data.data.tender);
      setMyBid(res.data.data.myBid);
    } catch {
      toast.error("Failed to load tender.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [id]);

  if (loading) return <PageLoader />;
  if (!tender) return null;

  const canBid =
    tender.status === "OPEN" && new Date() < new Date(tender.biddingEndDate);

  return (
    <div className="max-w-4xl mx-auto">
      <div className="detail-page-heading justify-start">
        <Link
          to="/vendor/tenders"
          aria-label="Back to tenders"
          className="icon-button"
        >
          <ArrowLeftIcon className="h-4 w-4 text-gray-500" />
        </Link>
        <div className="flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-mono text-sm text-blue-600 font-semibold">
              {tender.referenceNumber}
            </span>
            <StatusBadge status={tender.status} type="tender" />
          </div>
          <h1 className="text-xl font-bold text-gray-900 mt-0.5">
            {tender.title}
          </h1>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main details */}
        <div className="lg:col-span-2 space-y-4">
          <div className="card">
            <h2 className="text-base font-semibold text-gray-900 mb-4">
              Tender Details
            </h2>
            <dl className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <dt className="text-gray-500">Product</dt>
                <dd className="font-medium">{tender.productName}</dd>
              </div>
              <div>
                <dt className="text-gray-500">Category</dt>
                <dd className="font-medium">{tender.category}</dd>
              </div>
              <div>
                <dt className="text-gray-500">Required Quantity</dt>
                <dd className="font-medium">
                  {tender.quantity?.toLocaleString()} {tender.unit}
                </dd>
              </div>
              <div>
                <dt className="text-gray-500">Delivery Location</dt>
                <dd className="font-medium">{tender.deliveryLocation}</dd>
              </div>
              <div>
                <dt className="text-gray-500">Delivery Deadline</dt>
                <dd className="font-medium">
                  {formatDate(tender.deliveryDeadline)}
                </dd>
              </div>
              <div>
                <dt className="text-gray-500">Currency</dt>
                <dd className="font-medium">{tender.currency}</dd>
              </div>
            </dl>
          </div>
          <div className="card">
            <h3 className="text-sm font-semibold text-gray-900 mb-2">
              Description
            </h3>
            <p className="text-sm text-gray-600 whitespace-pre-wrap">
              {tender.description}
            </p>
            {tender.specifications && (
              <>
                <h3 className="text-sm font-semibold text-gray-900 mt-4 mb-2">
                  Specifications
                </h3>
                <p className="text-sm text-gray-600 whitespace-pre-wrap">
                  {tender.specifications}
                </p>
              </>
            )}
            {tender.termsAndConditions && (
              <>
                <h3 className="text-sm font-semibold text-gray-900 mt-4 mb-2">
                  Terms & Conditions
                </h3>
                <p className="text-sm text-gray-600 whitespace-pre-wrap">
                  {tender.termsAndConditions}
                </p>
              </>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          {/* Countdown */}
          <div className="card">
            <h2 className="text-sm font-semibold text-gray-900 mb-3">
              Bidding Status
            </h2>
            {tender.status === "OPEN" ? (
              <>
                <p className="text-xs text-gray-500 mb-1">Bidding closes:</p>
                <p className="text-sm font-medium text-gray-800 mb-2">
                  {formatDateTime(tender.biddingEndDate)}
                </p>
                <CountdownTimer endDate={tender.biddingEndDate} />
              </>
            ) : (
              <p className="text-sm text-gray-500">
                Bidding is {tender.status.toLowerCase()}.
              </p>
            )}
          </div>

          {/* My Bid */}
          <div className="card">
            <h2 className="text-sm font-semibold text-gray-900 mb-3">My Bid</h2>
            {myBid ? (
              <div>
                <dl className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <dt className="text-gray-500">Unit Price</dt>
                    <dd className="font-medium">
                      {formatCurrency(myBid.unitPrice, tender.currency)}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-gray-500">Total Amount</dt>
                    <dd className="font-semibold text-emerald-700">
                      {formatCurrency(myBid.totalAmount, tender.currency)}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-gray-500">Delivery Time</dt>
                    <dd className="font-medium">{myBid.deliveryTime} days</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-gray-500">Status</dt>
                    <dd>
                      <StatusBadge status={myBid.status} type="bid" />
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-gray-500">Submitted</dt>
                    <dd className="font-medium text-xs">
                      {formatDateTime(myBid.submittedAt)}
                    </dd>
                  </div>
                </dl>
                {myBid.status === "WINNING" && (
                  <div className="mt-3 bg-emerald-50 rounded-lg p-3 text-center">
                    <p className="text-emerald-700 font-semibold text-sm">
                      Your bid has been awarded.
                    </p>
                  </div>
                )}
                {myBid.status === "NOT_SELECTED" && (
                  <div className="mt-3 bg-gray-50 rounded-lg p-3 text-center">
                    <p className="text-gray-500 text-sm">
                      Your bid was not selected this time.
                    </p>
                  </div>
                )}
                {canBid && (
                  <button
                    className="btn-secondary w-full mt-4 flex items-center justify-center gap-2 text-sm"
                    onClick={() => setBidModalOpen(true)}
                  >
                    <PencilSquareIcon className="h-4 w-4" /> Edit Bid
                  </button>
                )}
              </div>
            ) : canBid ? (
              <div>
                <p className="text-sm text-gray-500 mb-4">
                  You haven't submitted a bid yet.
                </p>
                <button
                  className="btn-primary w-full"
                  onClick={() => setBidModalOpen(true)}
                >
                  Submit Bid
                </button>
              </div>
            ) : (
              <p className="text-sm text-gray-500">
                You did not submit a bid for this tender.
              </p>
            )}
          </div>
        </div>
      </div>

      <Modal
        isOpen={bidModalOpen}
        onClose={() => setBidModalOpen(false)}
        title={myBid ? "Edit Your Bid" : "Submit Bid"}
        size="lg"
      >
        <BidForm
          tender={tender}
          existingBid={myBid}
          onSuccess={() => {
            setBidModalOpen(false);
            load();
          }}
          onClose={() => setBidModalOpen(false)}
        />
      </Modal>
    </div>
  );
};

export default VendorTenderDetail;
