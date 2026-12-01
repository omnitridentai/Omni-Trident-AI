import { useState, useEffect } from "react";
import { vendorAPI } from "../../services/api";
import StatusBadge from "../../components/common/StatusBadge";
import CompanyRecord, {
  profileForm,
} from "../../components/common/CompanyRecord";
import LoadingSpinner, {
  PageLoader,
} from "../../components/common/LoadingSpinner";
import { formatDate, getErrorMessage } from "../../utils/helpers";
import toast from "react-hot-toast";
import {
  PencilSquareIcon,
  XMarkIcon,
  CheckIcon,
  ArrowPathIcon,
} from "@heroicons/react/24/outline";

export default function VendorProfile() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({});
  const [activeTab, setActiveTab] = useState("company");
  const load = async () => {
    setLoading(true);
    try {
      const res = await vendorAPI.getMyProfile();
      setProfile(res.data.data);
      setForm(profileForm(res.data.data));
    } catch {
      toast.error("Failed to load profile.");
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    load();
  }, []);
  const cancel = () => {
    setForm(profileForm(profile));
    setEditing(false);
  };
  const save = async () => {
    if (
      form.productCategories.includes("Other") &&
      !form.otherProducts.trim()
    ) {
      setActiveTab("products");
      toast.error("Please specify your other products.");
      return;
    }
    setSaving(true);
    try {
      await vendorAPI.updateProfile(profile._id, form);
      const res = await vendorAPI.getMyProfile();
      setProfile(res.data.data);
      setForm(profileForm(res.data.data));
      setEditing(false);
      toast.success("Profile updated successfully.");
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };
  if (loading) return <PageLoader />;
  if (!profile)
    return (
      <div className="card">
        <h1>Company profile unavailable</h1>
        <p className="my-3 text-gray-500">Your profile could not be loaded.</p>
        <button className="btn-secondary" onClick={load}>
          <ArrowPathIcon />
          Try again
        </button>
      </div>
    );
  return (
    <div className="record-page">
      <div className="page-eyebrow">YOUR COMPANY</div>
      <header className="company-record-header">
        <div className="record-avatar" aria-hidden="true">
          {profile.companyName?.slice(0, 2).toUpperCase()}
        </div>
        <div className="record-identity">
          <h1>{profile.companyName}</h1>
          <div className="record-meta">
            <StatusBadge status={profile.approvalStatus} type="vendor" />
            <span>Registered {formatDate(profile.createdAt)}</span>
          </div>
        </div>
        {!editing ? (
          <button
            onClick={() => {
              setForm(profileForm(profile));
              setEditing(true);
              if (activeTab === "documents") setActiveTab("contact");
            }}
            className="btn-secondary"
          >
            <PencilSquareIcon />
            Edit profile
          </button>
        ) : (
          <div className="record-edit-actions">
            <button
              disabled={saving}
              onClick={cancel}
              className="btn-secondary"
            >
              <XMarkIcon />
              Cancel
            </button>
            <button onClick={save} disabled={saving} className="btn-primary">
              {saving ? <LoadingSpinner size="sm" /> : <CheckIcon />}Save
              changes
            </button>
          </div>
        )}
      </header>
      {editing && (
        <div className="record-notice" role="status">
          <div>
            <strong>Editing company profile</strong>
            <p>
              Move between tabs to update your details, then save your changes.
            </p>
          </div>
          <span className="edit-indicator">Editing</span>
        </div>
      )}
      <CompanyRecord
        vendor={profile}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        editing={editing}
        saving={saving}
        form={form}
        onChange={(e) => {
          const { name, value } = e.target;
          setForm((prev) => ({ ...prev, [name]: value }));
        }}
        onCategoriesChange={(category) =>
          setForm((prev) => ({
            ...prev,
            productCategories: prev.productCategories.includes(category)
              ? prev.productCategories.filter((item) => item !== category)
              : [...prev.productCategories, category],
          }))
        }
      />
    </div>
  );
}
