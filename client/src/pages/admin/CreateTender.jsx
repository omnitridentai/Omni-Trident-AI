import { useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { tenderAPI } from "../../services/api";
import { getErrorMessage, PRODUCT_CATEGORIES } from "../../utils/helpers";
import toast from "react-hot-toast";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import { useForm } from "../../hooks/useForm";
import PageHeader from "../../components/common/PageHeader";
import { CheckCircleIcon, DocumentTextIcon } from "@heroicons/react/24/outline";

// Form field wrapper component - defined outside to prevent re-creation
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

// Input component - defined outside to prevent re-creation
const FormInput = ({ name, error, value, onChange, ...rest }) => (
  <input
    id={name}
    name={name}
    className={`form-input ${error ? "border-red-400" : ""}`}
    value={value}
    onChange={onChange}
    {...rest}
  />
);

//Select component - defined outside to prevent re-creation
const FormSelect = ({
  name,
  error,
  value,
  onChange,
  options,
  children,
  ...rest
}) => (
  <select
    id={name}
    name={name}
    className={`form-input ${error ? "border-red-400" : ""}`}
    value={value}
    onChange={onChange}
    {...rest}
  >
    {children}
  </select>
);

// Textarea component - defined outside to prevent re-creation
const FormTextarea = ({ name, error, value, onChange, ...rest }) => (
  <textarea
    id={name}
    name={name}
    className={`form-input ${error ? "border-red-400" : ""}`}
    value={value}
    onChange={onChange}
    {...rest}
  />
);

const CreateTender = () => {
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);

  const {
    values: form,
    errors,
    handleChange,
    setValue,
    setMultipleErrors,
  } = useForm({
    title: "",
    productName: "",
    category: "",
    description: "",
    quantity: "",
    unit: "",
    specifications: "",
    brandPreference: "",
    deliveryLocation: "HAMS Hospital, Dhumbarahi, Kathmandu",
    deliveryDeadline: "",
    additionalRequirements: "",
    termsAndConditions: "",
    referenceRate: "",
    currency: "NPR",
    taxIncluded: false,
    deliveryChargesIncluded: false,
    biddingStartDate: "",
    biddingEndDate: "",
  });

  const validate = () => {
    const e = {};
    if (!form.title) e.title = "Tender title is required.";
    if (!form.productName) e.productName = "Product name is required.";
    if (!form.category) e.category = "Category is required.";
    if (!form.description) e.description = "Description is required.";
    if (!form.quantity || Number(form.quantity) < 1)
      e.quantity = "Valid quantity is required.";
    if (!form.unit) e.unit = "Unit is required.";
    if (!form.deliveryLocation)
      e.deliveryLocation = "Delivery location is required.";
    if (!form.deliveryDeadline)
      e.deliveryDeadline = "Delivery deadline is required.";
    if (!form.biddingEndDate)
      e.biddingEndDate = "Bidding end date is required.";
    if (form.biddingEndDate && new Date(form.biddingEndDate) <= new Date()) {
      e.biddingEndDate = "Bidding end date must be in the future.";
    }
    setMultipleErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleCheckboxChange = useCallback(
    (name) => (e) => {
      setValue(name, e.target.checked);
    },
    [setValue],
  );

  const handleSave = async (publish = false) => {
    if (!validate()) return;
    const setter = publish ? setPublishing : setSaving;
    setter(true);
    try {
      const res = await tenderAPI.create(form);
      const tenderId = res.data.data._id;

      if (publish) {
        await tenderAPI.publish(tenderId);
        toast.success("Tender created and published!");
      } else {
        toast.success("Tender saved as draft.");
      }
      navigate("/admin/tenders");
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setter(false);
    }
  };

  return (
    <div className="tender-editor">
      <PageHeader
        eyebrow="PROCUREMENT / NEW TENDER"
        title="Create tender"
        description="Define your requirements, delivery terms and bidding window."
      />

      <div className="editor-layout">
        <div className="space-y-6">
          {/* Tender Info */}
          <div className="card form-section" id="tender-basics">
            <h2 className="text-base font-semibold text-gray-900 border-b border-gray-100 pb-3 mb-4">
              Tender Information
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <FormField
                  label="Tender Title"
                  name="title"
                  error={errors.title}
                >
                  <FormInput
                    name="title"
                    value={form.title}
                    onChange={handleChange}
                    error={errors.title}
                    placeholder="Supply of Surgical Gloves"
                  />
                </FormField>
              </div>
              <FormField
                label="Product Name"
                name="productName"
                error={errors.productName}
              >
                <FormInput
                  name="productName"
                  value={form.productName}
                  onChange={handleChange}
                  error={errors.productName}
                  placeholder="Surgical Gloves"
                />
              </FormField>
              <FormField
                label="Product Category"
                name="category"
                error={errors.category}
              >
                <FormSelect
                  name="category"
                  value={form.category}
                  onChange={handleChange}
                  error={errors.category}
                >
                  <option value="">Select category...</option>
                  {PRODUCT_CATEGORIES.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </FormSelect>
              </FormField>
              <FormField
                label="Quantity"
                name="quantity"
                error={errors.quantity}
              >
                <FormInput
                  name="quantity"
                  value={form.quantity}
                  onChange={handleChange}
                  error={errors.quantity}
                  type="number"
                  min="1"
                  placeholder="10000"
                />
              </FormField>
              <FormField label="Unit" name="unit" error={errors.unit}>
                <FormInput
                  name="unit"
                  value={form.unit}
                  onChange={handleChange}
                  error={errors.unit}
                  placeholder="Boxes / Pieces / Sets / Kg"
                />
              </FormField>
              <div className="sm:col-span-2">
                <FormField
                  label="Product Description"
                  name="description"
                  error={errors.description}
                >
                  <FormTextarea
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    error={errors.description}
                    rows={3}
                    placeholder="Detailed description of the product requirements..."
                  />
                </FormField>
              </div>
              <div className="sm:col-span-2">
                <FormField
                  label="Required Specifications"
                  name="specifications"
                  required={false}
                  error={errors.specifications}
                >
                  <FormTextarea
                    name="specifications"
                    value={form.specifications}
                    onChange={handleChange}
                    error={errors.specifications}
                    rows={2}
                    placeholder="Technical specifications, standards, certifications..."
                  />
                </FormField>
              </div>
              <FormField
                label="Brand Preference"
                name="brandPreference"
                required={false}
                error={errors.brandPreference}
              >
                <FormInput
                  name="brandPreference"
                  value={form.brandPreference}
                  onChange={handleChange}
                  error={errors.brandPreference}
                  placeholder="3M, Ansell (optional)"
                />
              </FormField>
              <FormField
                label="Delivery Location"
                name="deliveryLocation"
                error={errors.deliveryLocation}
              >
                <FormInput
                  name="deliveryLocation"
                  value={form.deliveryLocation}
                  onChange={handleChange}
                  error={errors.deliveryLocation}
                  placeholder="HAMS Hospital, Kathmandu"
                />
              </FormField>
              <FormField
                label="Required Delivery Deadline"
                name="deliveryDeadline"
                error={errors.deliveryDeadline}
              >
                <FormInput
                  name="deliveryDeadline"
                  value={form.deliveryDeadline}
                  onChange={handleChange}
                  error={errors.deliveryDeadline}
                  type="date"
                  min={new Date().toISOString().split("T")[0]}
                />
              </FormField>
            </div>
          </div>

          {/* Terms & Additional */}
          <div className="card form-section" id="tender-terms">
            <h2 className="text-base font-semibold text-gray-900 border-b border-gray-100 pb-3 mb-4">
              Additional Requirements & Terms
            </h2>
            <div className="space-y-4">
              <FormField
                label="Additional Requirements"
                name="additionalRequirements"
                required={false}
              >
                <FormTextarea
                  name="additionalRequirements"
                  value={form.additionalRequirements}
                  onChange={handleChange}
                  rows={2}
                  placeholder="Any additional requirements..."
                />
              </FormField>
              <FormField
                label="Terms & Conditions"
                name="termsAndConditions"
                required={false}
              >
                <FormTextarea
                  name="termsAndConditions"
                  value={form.termsAndConditions}
                  onChange={handleChange}
                  rows={3}
                  placeholder="Terms and conditions for this tender..."
                />
              </FormField>
            </div>
          </div>

          {/* Pricing */}
          <div className="card form-section" id="tender-pricing">
            <h2 className="text-base font-semibold text-gray-900 border-b border-gray-100 pb-3 mb-4">
              Pricing
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <FormField
                label="Reference Rate (Optional)"
                name="referenceRate"
                required={false}
              >
                <FormInput
                  name="referenceRate"
                  value={form.referenceRate}
                  onChange={handleChange}
                  type="number"
                  min="0"
                  placeholder="e.g. 1500"
                />
              </FormField>
              <FormField label="Currency" name="currency">
                <FormSelect
                  name="currency"
                  value={form.currency}
                  onChange={handleChange}
                >
                  <option value="NPR">NPR</option>
                  <option value="USD">USD</option>
                </FormSelect>
              </FormField>
              <div className="flex flex-col gap-3 pt-5">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    className="rounded text-blue-700"
                    checked={form.taxIncluded}
                    onChange={handleCheckboxChange("taxIncluded")}
                  />
                  <span className="text-sm text-gray-600">
                    Tax/VAT included in price
                  </span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    className="rounded text-blue-700"
                    checked={form.deliveryChargesIncluded}
                    onChange={handleCheckboxChange("deliveryChargesIncluded")}
                  />
                  <span className="text-sm text-gray-600">
                    Delivery charges included
                  </span>
                </label>
              </div>
            </div>
          </div>

          {/* Timeline */}
          <div className="card form-section" id="tender-timeline">
            <h2 className="text-base font-semibold text-gray-900 border-b border-gray-100 pb-3 mb-4">
              Tender Timeline
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField
                label="Bidding Start Date (Optional)"
                name="biddingStartDate"
                required={false}
              >
                <FormInput
                  name="biddingStartDate"
                  value={form.biddingStartDate}
                  onChange={handleChange}
                  type="datetime-local"
                />
              </FormField>
              <FormField
                label="Bidding End Date / Deadline"
                name="biddingEndDate"
                error={errors.biddingEndDate}
              >
                <FormInput
                  name="biddingEndDate"
                  value={form.biddingEndDate}
                  onChange={handleChange}
                  error={errors.biddingEndDate}
                  type="datetime-local"
                />
              </FormField>
            </div>
            <p className="text-xs text-gray-400 mt-2">
              If bidding start date is not set, the tender will be open to bids
              as soon as it is published.
              {' '}Publishing also emails all active, approved vendors with the tender details and bidding deadline.
            </p>
          </div>

          {/* Actions */}
          <div className="editor-actions flex flex-col sm:flex-row justify-end gap-3 pb-6">
            <button
              className="btn-secondary"
              onClick={() => navigate("/admin/tenders")}
            >
              Cancel
            </button>
            <button
              className="btn-secondary"
              onClick={() => handleSave(false)}
              disabled={saving || publishing}
            >
              {saving ? <LoadingSpinner size="sm" /> : "Save Draft"}
            </button>
            <button
              className="btn-primary"
              onClick={() => handleSave(true)}
              disabled={saving || publishing}
            >
              {publishing ? <LoadingSpinner size="sm" /> : "Publish Tender"}
            </button>
          </div>
        </div>
        <aside className="editor-summary">
          <span className="editor-summary-icon">
            <DocumentTextIcon />
          </span>
          <h2>Before you publish</h2>
          <p>Make it easy for vendors to send an accurate quotation.</p>
          <nav aria-label="Tender form sections">
            <a href="#tender-basics">Tender information</a>
            <a href="#tender-terms">Requirements & terms</a>
            <a href="#tender-pricing">Pricing</a>
            <a href="#tender-timeline">Bidding timeline</a>
          </nav>
          <div className="editor-checklist">
            {[
              [
                "Tender basics",
                Boolean(
                  form.title &&
                  form.productName &&
                  form.category &&
                  form.description &&
                  Number(form.quantity) > 0 &&
                  form.unit,
                ),
              ],
              [
                "Delivery information",
                Boolean(form.deliveryLocation && form.deliveryDeadline),
              ],
              [
                "Bidding deadline",
                Boolean(
                  form.biddingEndDate &&
                  new Date(form.biddingEndDate) > new Date(),
                ),
              ],
            ].map(([label, complete]) => (
              <div key={label} className={complete ? "is-complete" : ""}>
                <CheckCircleIcon />
                <span>{label}</span>
              </div>
            ))}
          </div>
          <p className="editor-draft-note">
            Not ready yet? Save a draft and return to it before publishing.
          </p>
        </aside>
      </div>
    </div>
  );
};

export default CreateTender;
