import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { vendorAPI } from "../../services/api";
import StatusBadge from "../../components/common/StatusBadge";
import CompanyRecord from "../../components/common/CompanyRecord";
import DeleteVendorButton from "../../components/common/DeleteVendorButton";
import { PageLoader } from "../../components/common/LoadingSpinner";
import { formatDate } from "../../utils/helpers";
import { ArrowLeftIcon, ArrowPathIcon } from "@heroicons/react/24/outline";
import toast from "react-hot-toast";

export default function VendorDetail() {
  const { id } = useParams();
  const [vendor, setVendor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("company");
  const load = async () => {
    setLoading(true);
    setVendor(null);
    try {
      const res = await vendorAPI.getById(id);
      setVendor(res.data.data);
    } catch {
      toast.error("Failed to load vendor.");
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    setActiveTab("company");
    load();
  }, [id]);
  if (loading) return <PageLoader />;
  return (
    <div className="record-page">
      <Link to="/admin/vendors" className="back-link">
        <ArrowLeftIcon />
        Vendor directory
      </Link>
      {!vendor ? (
        <div className="card">
          <h1>Vendor unavailable</h1>
          <p className="text-gray-500 my-3">
            The vendor could not be loaded. Try again or return to the
            directory.
          </p>
          <button className="btn-secondary" onClick={load}>
            <ArrowPathIcon />
            Try again
          </button>
        </div>
      ) : (
        <>
          <header className="company-record-header">
            <div className="record-avatar" aria-hidden="true">
              {vendor.companyName?.slice(0, 2).toUpperCase()}
            </div>
            <div className="record-identity">
              <p className="page-eyebrow">VENDOR RECORD</p>
              <h1>{vendor.companyName}</h1>
              <div className="record-meta">
                <span>{vendor.businessType || "Registered supplier"}</span>
                <span>
                  {vendor.city || vendor.district || "Location not provided"}
                </span>
                <span>Registered {formatDate(vendor.createdAt)}</span>
              </div>
            </div>
            <StatusBadge status={vendor.approvalStatus} type="vendor" />
          </header>
          {vendor.approvalStatus === "PENDING" && (
            <div className="record-notice">
              <div>
                <strong>Registration awaiting review</strong>
                <p>
                  Review company documents and verify payment before making a
                  decision.
                </p>
              </div>
              <button
                className="text-link"
                onClick={() => setActiveTab("payment")}
              >
                Review registration →
              </button>
            </div>
          )}
          {vendor.approvalStatus === "REJECTED" && vendor.rejectionReason && (
            <div role="status" className="workspace-alert">
              <div>
                <strong>Registration declined</strong>
                <p>{vendor.rejectionReason}</p>
              </div>
            </div>
          )}
          <CompanyRecord
            vendor={vendor}
            activeTab={activeTab}
            onTabChange={setActiveTab}
            admin
            onUpdated={setVendor}
          />
          {vendor.approvalStatus === "SUSPENDED" && (
            <div className="mt-6 flex justify-end">
              <DeleteVendorButton vendor={vendor} />
            </div>
          )}
        </>
      )}
    </div>
  );
}
