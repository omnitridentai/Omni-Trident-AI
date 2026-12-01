import { useState, useEffect, useCallback } from "react";
import { vendorAPI } from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import StatusBadge from "../../components/common/StatusBadge";
import VendorCompanyDocuments from "../../components/common/VendorCompanyDocuments";
import { PageLoader } from "../../components/common/LoadingSpinner";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import {
  formatDate,
  PRODUCT_CATEGORIES,
  NEPAL_PROVINCES,
  getErrorMessage,
} from "../../utils/helpers";
import toast from "react-hot-toast";
import {
  PencilSquareIcon,
  XMarkIcon,
  CheckIcon,
} from "@heroicons/react/24/outline";

const VendorProfile = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({});

  // Stable onChange handler
  const handleChange = useCallback((e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }, []);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await vendorAPI.getMyProfile();
        const data = res.data.data;
        setProfile(data);
        setForm({
          phone: data.phone || "",
          address: data.address || "",
          city: data.city || "",
          district: data.district || "",
          province: data.province || "",
          website: data.website || "",
          businessType: data.businessType || "",
          description: data.description || "",
          brandsRepresented: data.brandsRepresented || "",
          hospitalExperience: data.hospitalExperience || "",
          productCategories: data.productCategories || [],
          otherProducts: data.otherProducts || "",
        });
      } catch {
        toast.error("Failed to load profile.");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const toggleCat = (cat) => {
    setForm((f) => ({
      ...f,
      productCategories: f.productCategories.includes(cat)
        ? f.productCategories.filter((c) => c !== cat)
        : [...f.productCategories, cat],
    }));
  };

  const handleSave = async () => {
    if (
      form.productCategories.includes("Other") &&
      !form.otherProducts.trim()
    ) {
      toast.error("Please specify your other products.");
      return;
    }
    setSaving(true);
    try {
      await vendorAPI.updateProfile(profile._id, form);
      toast.success("Profile updated successfully.");
      const res = await vendorAPI.getMyProfile();
      setProfile(res.data.data);
      setEditing(false);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <PageLoader />;
  if (!profile) return null;

  const Row = ({ label, value }) => (
    <div className="flex justify-between py-2 border-b border-gray-50 last:border-0">
      <dt className="text-sm text-gray-500">{label}</dt>
      <dd className="text-sm font-medium text-gray-900 text-right">
        {value || "—"}
      </dd>
    </div>
  );

  const isApproved = profile.approvalStatus === "APPROVED";

  return (
    <div className="max-w-4xl mx-auto">
      <div className="detail-page-heading">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {profile.companyName}
          </h1>
          <div className="flex items-center gap-2 mt-1">
            <StatusBadge status={profile.approvalStatus} type="vendor" />
            <span className="text-sm text-gray-500">
              Registered {formatDate(profile.createdAt)}
            </span>
          </div>
        </div>
        {!editing ? (
          <button
            onClick={() => setEditing(true)}
            className="btn-secondary flex items-center gap-2"
          >
            <PencilSquareIcon className="h-4 w-4" /> Edit Profile
          </button>
        ) : (
          <div className="flex gap-2 flex-wrap">
            <button
              onClick={() => setEditing(false)}
              className="btn-secondary flex items-center gap-1"
            >
              <XMarkIcon className="h-4 w-4" /> Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={saving}
              className="btn-primary flex items-center gap-1"
            >
              {saving ? (
                <LoadingSpinner size="sm" />
              ) : (
                <>
                  <CheckIcon className="h-4 w-4" /> Save
                </>
              )}
            </button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-4">
          {/* Locked info */}
          <div className="card">
            <h2 className="text-base font-semibold text-gray-900 mb-3">
              Company Registration
            </h2>
            <p className="text-xs text-gray-400 mb-3 italic">
              These fields are locked after approval.
            </p>
            <dl>
              <Row label="Company Name" value={profile.companyName} />
              <Row
                label="Registration No."
                value={profile.registrationNumber}
              />
              <Row
                label="PAN"
                value={profile.panNumber || profile.panVatNumber}
              />
              <Row label="VAT Number" value={profile.vatNumber} />
              <Row label="EXIM Code" value={profile.eximCode} />
            </dl>
          </div>
          {/* Editable contact */}
          <div className="card">
            <h2 className="text-base font-semibold text-gray-900 mb-3">
              Contact Information
            </h2>
            {editing ? (
              <div className="space-y-3">
                <div>
                  <label htmlFor="phone" className="form-label">
                    Phone
                  </label>
                  <input
                    id="phone"
                    name="phone"
                    className="form-input"
                    value={form.phone}
                    onChange={handleChange}
                  />
                </div>
                <div>
                  <label htmlFor="businessType" className="form-label">
                    Business Type
                  </label>
                  <input
                    id="businessType"
                    name="businessType"
                    className="form-input"
                    value={form.businessType}
                    onChange={handleChange}
                  />
                </div>
              </div>
            ) : (
              <dl>
                <Row label="Contact Person" value={profile.contactPerson} />
                <Row label="Email" value={profile.email} />
                <Row label="Phone" value={profile.phone} />
                <Row
                  label="Alternate Mobile Number"
                  value={profile.alternatePhone || "—"}
                />
                <Row label="Business Type" value={profile.businessType} />
              </dl>
            )}
          </div>
        </div>

        <div className="space-y-4">
          <div className="card">
            <h2 className="text-base font-semibold text-gray-900 mb-3">
              Address
            </h2>
            {editing ? (
              <div className="space-y-3">
                <div>
                  <label htmlFor="address" className="form-label">
                    Address
                  </label>
                  <input
                    id="address"
                    name="address"
                    className="form-input"
                    value={form.address}
                    onChange={handleChange}
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="city" className="form-label">
                      City
                    </label>
                    <input
                      id="city"
                      name="city"
                      className="form-input"
                      value={form.city}
                      onChange={handleChange}
                    />
                  </div>
                  <div>
                    <label htmlFor="district" className="form-label">
                      District
                    </label>
                    <input
                      id="district"
                      name="district"
                      className="form-input"
                      value={form.district}
                      onChange={handleChange}
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="province" className="form-label">
                    Province
                  </label>
                  <select
                    id="province"
                    name="province"
                    className="form-input"
                    value={form.province}
                    onChange={handleChange}
                  >
                    <option value="">Select...</option>
                    {NEPAL_PROVINCES.map((p) => (
                      <option key={p}>{p}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="website" className="form-label">
                    Website
                  </label>
                  <input
                    id="website"
                    name="website"
                    className="form-input"
                    value={form.website}
                    onChange={handleChange}
                  />
                </div>
              </div>
            ) : (
              <dl>
                <Row label="Address" value={profile.address} />
                <Row label="City" value={profile.city} />
                <Row label="District" value={profile.district} />
                <Row label="Province" value={profile.province} />
                <Row label="Website" value={profile.website} />
              </dl>
            )}
          </div>
          <div className="card">
            <h2 className="text-base font-semibold text-gray-900 mb-3">
              Products & Categories
            </h2>
            {editing ? (
              <div className="space-y-3">
                <div>
                  <label className="form-label">Product Categories</label>
                  <div className="grid grid-cols-2 gap-1 mt-1">
                    {PRODUCT_CATEGORIES.map((c) => (
                      <label
                        key={c}
                        className="flex items-center gap-2 cursor-pointer text-sm"
                      >
                        <input
                          type="checkbox"
                          className="rounded text-blue-700"
                          checked={form.productCategories.includes(c)}
                          onChange={() => toggleCat(c)}
                        />
                        {c}
                      </label>
                    ))}
                  </div>
                </div>
                {form.productCategories.includes("Other") && (
                  <div>
                    <label htmlFor="other-products" className="form-label">
                      Other products — please specify
                    </label>
                    <input
                      id="other-products"
                      name="otherProducts"
                      className="form-input"
                      maxLength={500}
                      value={form.otherProducts}
                      onChange={handleChange}
                    />
                  </div>
                )}
                <div>
                  <label htmlFor="brandsRepresented" className="form-label">
                    Brands Represented
                  </label>
                  <input
                    id="brandsRepresented"
                    name="brandsRepresented"
                    className="form-input"
                    value={form.brandsRepresented}
                    onChange={handleChange}
                  />
                </div>
                <div>
                  <label htmlFor="description" className="form-label">
                    Description
                  </label>
                  <textarea
                    id="description"
                    name="description"
                    rows={3}
                    className="form-input"
                    value={form.description}
                    onChange={handleChange}
                  />
                </div>
                <div>
                  <label htmlFor="hospitalExperience" className="form-label">
                    Hospital Experience
                  </label>
                  <textarea
                    id="hospitalExperience"
                    name="hospitalExperience"
                    rows={2}
                    className="form-input"
                    value={form.hospitalExperience}
                    onChange={handleChange}
                  />
                </div>
              </div>
            ) : (
              <div>
                <div className="flex flex-wrap gap-1 mb-3">
                  {profile.productCategories?.map((c) => (
                    <span
                      key={c}
                      className="px-2 py-0.5 bg-blue-50 text-blue-700 rounded text-xs"
                    >
                      {c}
                    </span>
                  ))}
                </div>
                {profile.brandsRepresented && (
                  <Row label="Brands" value={profile.brandsRepresented} />
                )}
                {profile.productCategories?.includes("Other") &&
                  profile.otherProducts && (
                    <Row label="Other products" value={profile.otherProducts} />
                  )}
                {profile.description && (
                  <div className="py-2">
                    <p className="text-xs text-gray-500 mb-1">Description</p>
                    <p className="text-sm text-gray-700">
                      {profile.description}
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
      <VendorCompanyDocuments vendor={profile} />
    </div>
  );
};

export default VendorProfile;
