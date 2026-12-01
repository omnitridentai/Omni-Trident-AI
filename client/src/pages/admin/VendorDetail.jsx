import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { vendorAPI } from "../../services/api";
import StatusBadge from "../../components/common/StatusBadge";
import VendorCompanyDocuments from "../../components/common/VendorCompanyDocuments";
import VendorPaymentReview from "../../components/common/VendorPaymentReview";
import DeleteVendorButton from "../../components/common/DeleteVendorButton";
import PageHeader from "../../components/common/PageHeader";
import { PageLoader } from "../../components/common/LoadingSpinner";
import { formatDate, formatDateTime } from "../../utils/helpers";
import { ArrowLeftIcon } from "@heroicons/react/24/outline";
import toast from "react-hot-toast";

const VendorDetail = () => {
  const { id } = useParams();
  const [vendor, setVendor] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await vendorAPI.getById(id);
        setVendor(res.data.data);
      } catch {
        toast.error("Failed to load vendor.");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  if (loading) return <PageLoader />;
  if (!vendor)
    return (
      <div className="p-8 text-center text-gray-500">Vendor not found.</div>
    );

  const Row = ({ label, value }) => (
    <div className="flex justify-between py-2 border-b border-gray-50 last:border-0">
      <dt className="text-sm text-gray-500">{label}</dt>
      <dd className="text-sm font-medium text-gray-900 text-right max-w-xs">
        {value || "—"}
      </dd>
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto">
      <Link to="/admin/vendors" className="back-link">
        <ArrowLeftIcon />
        Vendor directory
      </Link>
      <PageHeader
        eyebrow="VENDOR PROFILE"
        title={vendor.companyName}
        description={`${vendor.businessType} · Registered ${formatDate(vendor.createdAt)}`}
      >
        <StatusBadge status={vendor.approvalStatus} type="vendor" />
      </PageHeader>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-4">
          <div className="card">
            <h2 className="text-base font-semibold text-gray-900 mb-3">
              Contact Information
            </h2>
            <dl>
              <Row label="Contact Person" value={vendor.contactPerson} />
              <Row label="Email" value={vendor.email} />
              <Row label="Phone" value={vendor.phone} />
              <Row
                label="Alternate Mobile Number"
                value={vendor.alternatePhone || "—"}
              />
              <Row label="Website" value={vendor.website} />
            </dl>
          </div>
          <div className="card">
            <h2 className="text-base font-semibold text-gray-900 mb-3">
              Company Details
            </h2>
            <dl>
              <Row label="Registration No." value={vendor.registrationNumber} />
              <Row
                label="PAN"
                value={vendor.panNumber || vendor.panVatNumber}
              />
              <Row label="VAT Number" value={vendor.vatNumber} />
              <Row label="EXIM Code" value={vendor.eximCode} />
              <Row label="Business Type" value={vendor.businessType} />
              <Row
                label="Years in Business"
                value={`${vendor.yearsInBusiness} years`}
              />
            </dl>
          </div>
        </div>

        <div className="space-y-4">
          <div className="card">
            <h2 className="text-base font-semibold text-gray-900 mb-3">
              Address
            </h2>
            <dl>
              <Row label="Address" value={vendor.address} />
              <Row label="City" value={vendor.city} />
              <Row label="District" value={vendor.district} />
              <Row label="Province" value={vendor.province} />
            </dl>
          </div>
          <div className="card">
            <h2 className="text-base font-semibold text-gray-900 mb-3">
              Products & Experience
            </h2>
            <div className="mb-3">
              <p className="text-xs text-gray-500 mb-1">Categories</p>
              <div className="flex flex-wrap gap-1">
                {vendor.productCategories?.map((c) => (
                  <span
                    key={c}
                    className="px-2 py-0.5 bg-blue-50 text-blue-700 rounded text-xs"
                  >
                    {c}
                  </span>
                ))}
              </div>
            </div>
            {vendor.brandsRepresented && (
              <Row label="Brands" value={vendor.brandsRepresented} />
            )}
            {vendor.productCategories?.includes("Other") &&
              vendor.otherProducts && (
                <Row label="Other products" value={vendor.otherProducts} />
              )}
            {vendor.description && (
              <div className="py-2">
                <p className="text-xs text-gray-500 mb-1">Description</p>
                <p className="text-sm text-gray-700">{vendor.description}</p>
              </div>
            )}
            {vendor.hospitalExperience && (
              <div className="py-2">
                <p className="text-xs text-gray-500 mb-1">
                  Hospital Experience
                </p>
                <p className="text-sm text-gray-700">
                  {vendor.hospitalExperience}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      <VendorCompanyDocuments vendor={vendor} />
      <VendorPaymentReview vendor={vendor} onUpdated={setVendor} />
      {vendor.approvalStatus === "SUSPENDED" && (
        <div className="mt-6 flex justify-end">
          <DeleteVendorButton vendor={vendor} />
        </div>
      )}
      {vendor.approvalStatus === "REJECTED" && vendor.rejectionReason && (
        <div className="card border-red-200 bg-red-50 mt-4">
          <p className="text-sm font-semibold text-red-700 mb-1">
            Rejection Reason
          </p>
          <p className="text-sm text-red-600">{vendor.rejectionReason}</p>
        </div>
      )}
    </div>
  );
};

export default VendorDetail;
