import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { tenderAPI } from "../../services/api";
import StatusBadge, {
  getStatusLabel,
} from "../../components/common/StatusBadge";
import PageHeader from "../../components/common/PageHeader";
import CountdownTimer from "../../components/common/CountdownTimer";
import Pagination from "../../components/common/Pagination";
import EmptyState from "../../components/common/EmptyState";
import { PageLoader } from "../../components/common/LoadingSpinner";
import { formatDate, PRODUCT_CATEGORIES } from "../../utils/helpers";
import { MagnifyingGlassIcon, FunnelIcon } from "@heroicons/react/24/outline";

const STATUSES = ["", "OPEN", "CLOSED", "AWARDED"];

const VendorTenders = () => {
  const [tenders, setTenders] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    search: "",
    status: "OPEN",
    category: "",
    page: 1,
  });

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const res = await tenderAPI.getAll({ ...filters, limit: 12 });
        setTenders(res.data.data || []);
        setPagination(res.data.pagination);
      } catch {
        /* silent */
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [filters]);

  return (
    <div>
      <PageHeader
        eyebrow="OPPORTUNITIES"
        title="Browse tenders"
        description="Explore hospital procurement opportunities and find your next tender."
      />

      {/* Filters */}
      <div className="card mb-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              className="form-input pl-9"
              placeholder="Search tenders..."
              aria-label="Search tenders"
              value={filters.search}
              onChange={(e) =>
                setFilters({ ...filters, search: e.target.value, page: 1 })
              }
            />
          </div>
          <select
            aria-label="Filter by tender status"
            className="form-input w-40"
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
          <select
            aria-label="Filter by product category"
            className="form-input w-48"
            value={filters.category}
            onChange={(e) =>
              setFilters({ ...filters, category: e.target.value, page: 1 })
            }
          >
            <option value="">All Categories</option>
            {PRODUCT_CATEGORIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <PageLoader />
      ) : (
        <>
          {tenders.length === 0 ? (
            <EmptyState
              title="No tenders available"
              description="No tenders match your filters."
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {tenders.map((t) => (
                <div
                  key={t._id}
                  className="card tender-grid-card flex flex-col"
                >
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <span className="font-mono text-xs text-blue-700 font-semibold">
                      {t.referenceNumber}
                    </span>
                    <StatusBadge status={t.status} type="tender" />
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-1 leading-tight">
                    {t.title}
                  </h3>
                  <p className="text-sm text-gray-500 mb-1">{t.productName}</p>
                  <p className="text-sm text-gray-500">
                    {t.quantity?.toLocaleString()} {t.unit} · {t.category}
                  </p>
                  <div className="flex-1 mt-3 pt-3 border-t border-gray-100">
                    <div className="text-xs text-gray-500 mb-1">
                      Bidding closes:
                    </div>
                    <div className="text-xs font-medium text-gray-700">
                      {formatDate(t.biddingEndDate)}
                    </div>
                    {t.status === "OPEN" && (
                      <div className="mt-1">
                        <CountdownTimer endDate={t.biddingEndDate} />
                      </div>
                    )}
                  </div>
                  <div className="mt-4 flex gap-2">
                    <Link
                      to={`/vendor/tenders/${t._id}`}
                      className="btn-secondary text-sm flex-1 text-center"
                    >
                      View Details
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
          <div className="mt-4">
            <Pagination
              pagination={pagination}
              onPageChange={(p) => setFilters((f) => ({ ...f, page: p }))}
            />
          </div>
        </>
      )}
    </div>
  );
};

export default VendorTenders;
