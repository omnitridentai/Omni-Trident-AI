import { useState, useEffect } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { tenderAPI } from "../../services/api";
import StatusBadge, {
  getStatusLabel,
} from "../../components/common/StatusBadge";
import PageHeader from "../../components/common/PageHeader";
import Pagination from "../../components/common/Pagination";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import EmptyState from "../../components/common/EmptyState";
import { PageLoader } from "../../components/common/LoadingSpinner";
import {
  formatDate,
  formatDateTime,
  getErrorMessage,
} from "../../utils/helpers";
import toast from "react-hot-toast";
import {
  PlusIcon,
  MagnifyingGlassIcon,
  FunnelIcon,
  EyeIcon,
  PencilSquareIcon,
  CheckCircleIcon,
  XCircleIcon,
  StopCircleIcon,
} from "@heroicons/react/24/outline";

const STATUSES = [
  "",
  "DRAFT",
  "PUBLISHED",
  "OPEN",
  "CLOSED",
  "UNDER_REVIEW",
  "AWARDED",
  "CANCELLED",
];

const TenderManagement = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [tenders, setTenders] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    search: "",
    status: searchParams.get("status") || "",
    page: 1,
  });
  const [confirm, setConfirm] = useState({
    open: false,
    type: "",
    tender: null,
    loading: false,
  });

  const load = async () => {
    setLoading(true);
    try {
      const res = await tenderAPI.getAll({ ...filters, limit: 15 });
      setTenders(res.data.data);
      setPagination(res.data.pagination);
    } catch {
      toast.error("Failed to load tenders.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [filters]);

  const handleConfirmAction = async () => {
    const { type, tender } = confirm;
    setConfirm((c) => ({ ...c, loading: true }));
    try {
      if (type === "publish") await tenderAPI.publish(tender._id);
      if (type === "close") await tenderAPI.close(tender._id);
      if (type === "cancel") await tenderAPI.cancel(tender._id);
      toast.success(
        `Tender ${type === "publish" ? "published" : type === "close" ? "closed" : "cancelled"} successfully.`,
      );
      setConfirm({ open: false, type: "", tender: null, loading: false });
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
      setConfirm((c) => ({ ...c, loading: false }));
    }
  };

  const openConfirm = (type, tender) =>
    setConfirm({ open: true, type, tender, loading: false });

  const handleRowClick = (tenderId) => {
    navigate(`/admin/tenders/${tenderId}`);
  };

  const CONFIRM_CONFIG = {
    publish: {
      title: "Publish Tender",
      message: (t) =>
        `Publish "${t?.title}"? It will become visible to all approved vendors.`,
      btn: "Publish",
      variant: "primary",
    },
    close: {
      title: "End Bidding",
      message: (t) =>
        `Are you sure you want to end bidding for "${t?.title}"? Vendors will no longer be able to submit or modify bids.`,
      btn: "End Bidding",
      variant: "danger",
    },
    cancel: {
      title: "Cancel Tender",
      message: (t) =>
        `Cancel tender "${t?.title}"? This action cannot be undone.`,
      btn: "Cancel Tender",
      variant: "danger",
    },
    delete: {
      title: "Delete Tender",
      message: (t) =>
        `Permanently delete "${t?.title}"? This action cannot be undone and will remove all tender data.`,
      btn: "Delete Tender",
      variant: "danger",
    },
  };

  const cfg = confirm.type ? CONFIRM_CONFIG[confirm.type] : null;

  return (
    <div>
      <PageHeader
        eyebrow="PROCUREMENT"
        title="Tenders"
        description="Create, publish and manage your procurement opportunities."
      >
        <Link
          to="/admin/tenders/create"
          className="btn-primary flex items-center gap-2 self-start"
        >
          <PlusIcon className="h-4 w-4" />
          Create Tender
        </Link>
      </PageHeader>

      {/* Filters */}
      <div className="card mb-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              className="form-input pl-9"
              placeholder="Search by title, product, reference..."
              aria-label="Search tenders"
              value={filters.search}
              onChange={(e) =>
                setFilters({ ...filters, search: e.target.value, page: 1 })
              }
            />
          </div>
          <div className="flex items-center gap-2">
            <FunnelIcon className="h-4 w-4 text-gray-400 flex-shrink-0" />
            <select
              aria-label="Filter by tender status"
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

      {/* Table */}
      <div className="card overflow-hidden p-0">
        {loading ? (
          <PageLoader />
        ) : (
          <>
            {tenders.length === 0 ? (
              <EmptyState
                title="No tenders found"
                description="Create your first tender to get started."
              />
            ) : (
              <div className="overflow-x-auto">
                <table
                  className="w-full text-sm responsive-table"
                  aria-label="Procurement tenders"
                >
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="text-left px-4 py-3 font-medium text-gray-600">
                        Reference
                      </th>
                      <th className="text-left px-4 py-3 font-medium text-gray-600">
                        Product
                      </th>
                      <th className="text-right px-4 py-3 font-medium text-gray-600">
                        Qty
                      </th>
                      <th className="text-left px-4 py-3 font-medium text-gray-600">
                        Status
                      </th>
                      <th className="text-left px-4 py-3 font-medium text-gray-600">
                        Closing
                      </th>
                      <th className="text-left px-4 py-3 font-medium text-gray-600">
                        Created
                      </th>
                      <th className="text-center px-4 py-3 font-medium text-gray-600">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {tenders.map((t) => (
                      <tr
                        key={t._id}
                        tabIndex={0}
                        aria-label={`View ${t.title}`}
                        onKeyDown={(event) => {
                          if (
                            event.target === event.currentTarget &&
                            (event.key === "Enter" || event.key === " ")
                          ) {
                            event.preventDefault();
                            handleRowClick(t._id);
                          }
                        }}
                        onClick={() => handleRowClick(t._id)}
                        className="hover:bg-gray-50 transition-colors cursor-pointer"
                      >
                        <td data-label="Reference" className="px-4 py-3">
                          <p className="font-mono text-xs text-blue-700 font-semibold">
                            {t.referenceNumber}
                          </p>
                          <p className="text-xs text-gray-500 truncate max-w-[180px]">
                            {t.title}
                          </p>
                        </td>
                        <td data-label="Product" className="px-4 py-3">
                          <p className="font-medium text-gray-800">
                            {t.productName}
                          </p>
                          <p className="text-xs text-gray-400">{t.category}</p>
                        </td>
                        <td
                          data-label="Quantity"
                          className="px-4 py-3 text-right font-mono"
                        >
                          {t.quantity?.toLocaleString()} {t.unit}
                        </td>
                        <td data-label="Status" className="px-4 py-3">
                          <StatusBadge status={t.status} type="tender" />
                        </td>
                        <td
                          data-label="Closing date"
                          className="px-4 py-3 text-xs text-gray-500 whitespace-nowrap"
                        >
                          {formatDate(t.biddingEndDate)}
                        </td>
                        <td
                          data-label="Created"
                          className="px-4 py-3 text-xs text-gray-500 whitespace-nowrap"
                        >
                          {formatDate(t.createdAt)}
                        </td>
                        <td
                          data-label="Actions"
                          className="px-4 py-3"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="flex items-center justify-center gap-1">
                            <Link
                              to={`/admin/tenders/${t._id}`}
                              className="p-1.5 rounded-md hover:bg-blue-50 text-blue-600"
                              title="View"
                            >
                              <EyeIcon className="h-4 w-4" />
                            </Link>
                            {t.status === "DRAFT" && (
                              <>
                                <Link
                                  to={`/admin/tenders/${t._id}/edit`}
                                  className="p-1.5 rounded-md hover:bg-gray-100 text-gray-500"
                                  title="Edit"
                                >
                                  <PencilSquareIcon className="h-4 w-4" />
                                </Link>
                                <button
                                  onClick={() => openConfirm("publish", t)}
                                  className="p-1.5 rounded-md hover:bg-emerald-50 text-emerald-600"
                                  title="Publish"
                                >
                                  <CheckCircleIcon className="h-4 w-4" />
                                </button>
                              </>
                            )}
                            {(t.status === "OPEN" ||
                              t.status === "PUBLISHED") && (
                              <button
                                onClick={() => openConfirm("close", t)}
                                className="p-1.5 rounded-md hover:bg-orange-50 text-orange-500"
                                title="End Bidding"
                              >
                                <StopCircleIcon className="h-4 w-4" />
                              </button>
                            )}
                            {!["AWARDED", "CANCELLED"].includes(t.status) && (
                              <button
                                onClick={() => openConfirm("cancel", t)}
                                className="p-1.5 rounded-md hover:bg-red-50 text-red-500"
                                title="Cancel"
                              >
                                <XCircleIcon className="h-4 w-4" />
                              </button>
                            )}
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

      <ConfirmDialog
        isOpen={confirm.open}
        onClose={() =>
          setConfirm({ open: false, type: "", tender: null, loading: false })
        }
        onConfirm={handleConfirmAction}
        title={cfg?.title}
        message={cfg?.message(confirm.tender)}
        confirmText={cfg?.btn}
        variant={cfg?.variant}
        loading={confirm.loading}
      />
    </div>
  );
};

export default TenderManagement;
