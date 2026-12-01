import { useState, useEffect } from "react";
import { awardAPI } from "../../services/api";
import { PageLoader } from "../../components/common/LoadingSpinner";
import EmptyState from "../../components/common/EmptyState";
import Pagination from "../../components/common/Pagination";
import PageHeader from "../../components/common/PageHeader";
import { formatDate, formatCurrency } from "../../utils/helpers";
import { TrophyIcon } from "@heroicons/react/24/outline";
import { Link } from "react-router-dom";

const AwardsPage = () => {
  const [awards, setAwards] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const LIMIT = 15;

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const res = await awardAPI.getAll({ page, limit: LIMIT });
        setAwards(res.data.data.awards || []);
        setTotal(res.data.data.total || 0);
      } catch {
        /* silent */
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [page]);

  return (
    <div>
      <PageHeader
        eyebrow="PROCUREMENT RECORDS"
        title="Award history"
        description="A record of awarded tenders and your selected suppliers."
      />

      <div className="card overflow-hidden p-0">
        {loading ? (
          <PageLoader />
        ) : awards.length === 0 ? (
          <EmptyState
            title="No awards yet"
            description="Tender awards will appear here."
          />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table
                className="w-full text-sm responsive-table"
                aria-label="Tender award history"
              >
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="text-left px-4 py-3 font-medium text-gray-600">
                      Tender
                    </th>
                    <th className="text-left px-4 py-3 font-medium text-gray-600">
                      Winning Vendor
                    </th>
                    <th className="text-right px-4 py-3 font-medium text-gray-600">
                      Award Amount
                    </th>
                    <th className="text-right px-4 py-3 font-medium text-gray-600">
                      Delivery Time
                    </th>
                    <th className="text-left px-4 py-3 font-medium text-gray-600">
                      Awarded By
                    </th>
                    <th className="text-left px-4 py-3 font-medium text-gray-600">
                      Awarded On
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {awards.map((a) => (
                    <tr key={a._id} className="hover:bg-gray-50">
                      <td data-label="Tender" className="px-4 py-3">
                        <Link
                          to={`/admin/tenders/${a.tenderId?._id}`}
                          className="hover:underline"
                        >
                          <p className="font-mono text-xs text-blue-700 font-semibold">
                            {a.tenderId?.referenceNumber}
                          </p>
                          <p className="text-sm font-medium text-gray-900">
                            {a.tenderId?.title}
                          </p>
                          <p className="text-xs text-gray-400">
                            {a.tenderId?.productName}
                          </p>
                        </Link>
                      </td>
                      <td data-label="Winning vendor" className="px-4 py-3">
                        <p className="font-medium text-gray-900">
                          {a.vendorProfile?.companyName || a.vendorId?.name}
                        </p>
                        <p className="text-xs text-gray-400">
                          {a.vendorId?.email}
                        </p>
                      </td>
                      <td
                        data-label="Award amount"
                        className="px-4 py-3 text-right font-semibold text-emerald-700 font-mono"
                      >
                        {formatCurrency(a.awardAmount, a.tenderId?.currency)}
                      </td>
                      <td
                        data-label="Delivery time"
                        className="px-4 py-3 text-right text-gray-600"
                      >
                        {a.bidId?.deliveryTime} days
                      </td>
                      <td data-label="Awarded by" className="px-4 py-3">
                        <p className="text-sm text-gray-700">
                          {a.awardedBy?.name}
                        </p>
                      </td>
                      <td
                        data-label="Awarded on"
                        className="px-4 py-3 text-xs text-gray-500"
                      >
                        {formatDate(a.awardedAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination
              pagination={{
                total,
                page,
                pages: Math.ceil(total / LIMIT),
                limit: LIMIT,
              }}
              onPageChange={setPage}
            />
          </>
        )}
      </div>
    </div>
  );
};

export default AwardsPage;
