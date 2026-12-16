import { useState, useEffect } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { vendorAPI } from "../../services/api";
import StatusBadge, {
  getStatusLabel,
} from "../../components/common/StatusBadge";
import PageHeader from "../../components/common/PageHeader";
import Pagination from "../../components/common/Pagination";
import Modal from "../../components/common/Modal";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import DeleteVendorButton from "../../components/common/DeleteVendorButton";
import EmptyState from "../../components/common/EmptyState";
import { PageLoader } from "../../components/common/LoadingSpinner";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import { formatDate, getErrorMessage } from "../../utils/helpers";
import toast from "react-hot-toast";
import { isFinanceVerified, paymentReviewLabel } from "../../utils/paymentReview";
import {
  MagnifyingGlassIcon,
  FunnelIcon,
  EyeIcon,
} from "@heroicons/react/24/outline";

const STATUSES = ["", "PENDING", "APPROVED", "REJECTED", "SUSPENDED"];

const VendorManagement = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [vendors, setVendors] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [documentsReviewed, setDocumentsReviewed] = useState(false);
  const [filters, setFilters] = useState({
    search: "",
    status: searchParams.get("status") || "",
    page: 1,
  });
  const [action, setAction] = useState({
    open: false,
    type: "",
    vendor: null,
    reason: "",
    loading: false,
  });

  const load = async () => {
    setLoading(true);
    try {
      const res = await vendorAPI.getAll({ ...filters, limit: 15 });
      setVendors(res.data.data);
      setPagination(res.data.pagination);
    } catch {
      toast.error("Failed to load vendors.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [filters]);

  const handleAction = async () => {
    setAction((a) => ({ ...a, loading: true }));
    const statusMap = {
      approve: "APPROVED",
      reject: "REJECTED",
      suspend: "SUSPENDED",
      activate: "APPROVED",
    };
    const status = statusMap[action.type];
    try {
      await vendorAPI.updateStatus(action.vendor._id, {
        status,
        rejectionReason: action.reason,
        documentsReviewed,
      });
      toast.success(`Vendor ${action.type}d successfully.`);
      setAction({
        open: false,
        type: "",
        vendor: null,
        reason: "",
        loading: false,
      });
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
      setAction((a) => ({ ...a, loading: false }));
    }
  };

  const openAction = (type, vendor) => {
    setDocumentsReviewed(false);
    setAction({ open: true, type, vendor, reason: "", loading: false });
  };

  return (
    <div>
      <PageHeader
        eyebrow="SUPPLIER NETWORK"
        title="Vendor directory"
        description="Review registrations, check finance verification and manage your supplier network."
      />

      {/* Filters */}
      <div className="card mb-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              className="form-input pl-9"
              placeholder="Search by company, email, contact..."
              aria-label="Search vendors"
              value={filters.search}
              onChange={(e) =>
                setFilters({ ...filters, search: e.target.value, page: 1 })
              }
            />
          </div>
          <div className="flex items-center gap-2">
            <FunnelIcon className="h-4 w-4 text-gray-400 flex-shrink-0" />
            <select
              aria-label="Filter by vendor status"
              className="form-input w-44"
              value={filters.status}
              onChange={(e) =>
                setFilters({ ...filters, status: e.target.value, page: 1 })
              }
            >
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {getStatusLabel(s) || "All statuses"}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="card overflow-hidden p-0">
        {loading ? (
          <PageLoader />
        ) : (
          <>
            {vendors.length === 0 ? (
              <EmptyState
                icon="🏢"
                title="No vendors found"
                description="No vendors match your filters."
              />
            ) : (
              <div className="overflow-x-auto">
                <table
                  className="w-full text-sm responsive-table"
                  aria-label="Registered vendors"
                >
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="text-left px-4 py-3 font-medium text-gray-600">
                        Company
                      </th>
                      <th className="text-left px-4 py-3 font-medium text-gray-600">
                        Contact
                      </th>
                      <th className="text-left px-4 py-3 font-medium text-gray-600">
                        Registration
                      </th>
                      <th className="text-left px-4 py-3 font-medium text-gray-600">
                        Status
                      </th>
                      <th className="text-left px-4 py-3 font-medium text-gray-600">
                        Registered
                      </th>
                      <th className="text-center px-4 py-3 font-medium text-gray-600">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {vendors.map((v) => (
                      <tr
                        key={v._id}
                        tabIndex={0}
                        aria-label={`View ${v.companyName}`}
                        onClick={(event) => {
                          if (!event.target.closest("a, button"))
                            navigate(`/admin/vendors/${v._id}`);
                        }}
                        onKeyDown={(event) => {
                          if (
                            event.target === event.currentTarget &&
                            (event.key === "Enter" || event.key === " ")
                          ) {
                            event.preventDefault();
                            navigate(`/admin/vendors/${v._id}`);
                          }
                        }}
                        className="hover:bg-gray-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-600 transition-colors cursor-pointer"
                      >
                        <td data-label="Company" className="px-4 py-3">
                          <p className="font-medium text-gray-900">
                            {v.companyName}
                          </p>
                          <p className="text-xs text-gray-400">
                            {v.businessType}
                          </p>
                        </td>
                        <td data-label="Contact" className="px-4 py-3">
                          <p className="text-gray-700">{v.contactPerson}</p>
                          <p className="text-xs text-gray-400">{v.email}</p>
                          <p className="text-xs text-gray-400">{v.phone}</p>
                        </td>
                        <td data-label="Registration" className="px-4 py-3">
                          <p className="text-xs text-gray-600 font-mono">
                            {v.registrationNumber}
                          </p>
                          <p className="text-xs text-gray-400">
                            PAN: {v.panVatNumber}
                          </p>
                        </td>
                        <td data-label="Status" className="px-4 py-3">
                          <StatusBadge
                            status={v.approvalStatus}
                            type="vendor"
                          />
                          {v.payment?.method && (
                            <p className="text-xs text-gray-500 mt-1">
                              Payment:{" "}
                              {paymentReviewLabel(v.payment)}
                            </p>
                          )}
                        </td>
                        <td
                          data-label="Registered"
                          className="px-4 py-3 text-xs text-gray-500"
                        >
                          {formatDate(v.createdAt)}
                        </td>
                        <td data-label="Actions" className="px-4 py-3">
                          <div className="flex items-center justify-center gap-1 flex-wrap">
                            <Link
                              to={`/admin/vendors/${v._id}`}
                              className="p-1.5 rounded-md hover:bg-blue-50 text-blue-600"
                              title="View"
                            >
                              <EyeIcon className="h-4 w-4" />
                            </Link>
                            {v.approvalStatus === "PENDING" && (
                              <>
                                <button
                                  onClick={() => openAction("approve", v)}
                                  className="text-xs btn-success py-1 px-2"
                                >
                                  Approve
                                </button>
                                <button
                                  onClick={() => openAction("reject", v)}
                                  className="text-xs btn-danger py-1 px-2"
                                >
                                  Reject
                                </button>
                              </>
                            )}
                            {v.approvalStatus === "APPROVED" && (
                              <button
                                onClick={() => openAction("suspend", v)}
                                className="text-xs bg-orange-100 text-orange-700 border border-orange-200 rounded-md py-1 px-2 hover:bg-orange-200 transition-colors"
                              >
                                Suspend
                              </button>
                            )}
                            {(v.approvalStatus === "SUSPENDED" ||
                              v.approvalStatus === "REJECTED") && (
                              <button
                                onClick={() => openAction("activate", v)}
                                className="text-xs btn-success py-1 px-2"
                              >
                                Activate
                              </button>
                            )}
                            <DeleteVendorButton
                              vendor={v}
                              onDeleted={load}
                              compact
                            />
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            <Pagination
              pagination={pagination}
              onPageChange={(p) => setFilters((f) => ({ ...f, page: p }))}
            />
          </>
        )}
      </div>

      {/* Action Modal */}
      <Modal
        isOpen={action.open}
        onClose={() =>
          !action.loading &&
          setAction({
            open: false,
            type: "",
            vendor: null,
            reason: "",
            loading: false,
          })
        }
        title={
          action.type === "approve"
            ? "Approve Vendor"
            : action.type === "reject"
              ? "Reject Vendor"
              : action.type === "suspend"
                ? "Suspend Vendor"
                : "Activate Vendor"
        }
        size="sm"
      >
        <div className="p-6">
          {action.vendor && (
            <div className="mb-4">
              <p className="text-sm text-gray-600">
                {action.type === "approve" &&
                  `Approve ${action.vendor.companyName}? They will be able to log in and submit bids.`}
                {action.type === "reject" &&
                  `Reject ${action.vendor.companyName}? Their uploaded certificates and audit reports will be permanently deleted. Please provide a reason.`}
                {action.type === "suspend" &&
                  `Suspend ${action.vendor.companyName}? They will not be able to log in.`}
                {action.type === "activate" &&
                  `Reactivate ${action.vendor.companyName}?`}
              </p>
            </div>
          )}
          {action.type === "reject" && (
            <div className="mb-4">
              <label className="form-label">
                Rejection Reason<span className="text-red-500 ml-0.5">*</span>
              </label>
              <textarea
                rows={3}
                className="form-input"
                placeholder="Please provide a clear reason..."
                value={action.reason}
                onChange={(e) =>
                  setAction((a) => ({ ...a, reason: e.target.value }))
                }
              />
            </div>
          )}
          {["approve", "activate"].includes(action.type) && (
              <div className="mb-4 text-sm space-y-3">
                <Link
                  className="text-blue-700 underline"
                  to={`/admin/vendors/${action.vendor._id}`}
                >
                  Review company documents and finance status
                </Link>
                {action.vendor?.payment?.method && <p className={isFinanceVerified(action.vendor.payment) ? "text-emerald-700" : "text-amber-700"}>{paymentReviewLabel(action.vendor.payment)}</p>}
                <label className="flex gap-2">
                  <input
                    type="checkbox"
                    className="mt-1"
                    checked={documentsReviewed}
                    onChange={(e) => setDocumentsReviewed(e.target.checked)}
                  />
                  I have reviewed the company information and documents.
                </label>
              </div>
            )}
          <div className="flex gap-3 justify-end">
            <button
              className="btn-secondary"
              onClick={() =>
                setAction({
                  open: false,
                  type: "",
                  vendor: null,
                  reason: "",
                  loading: false,
                })
              }
              disabled={action.loading}
            >
              Cancel
            </button>
            <button
              className={
                action.type === "approve" || action.type === "activate"
                  ? "btn-success"
                  : "btn-danger"
              }
              onClick={handleAction}
              disabled={
                action.loading ||
                (action.type === "reject" && !action.reason.trim()) ||
                (["approve", "activate"].includes(action.type) &&
                  (!documentsReviewed || (Boolean(action.vendor?.payment?.method) && !isFinanceVerified(action.vendor.payment))))
              }
            >
              {action.loading ? <LoadingSpinner size="sm" /> : "Confirm"}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default VendorManagement;
