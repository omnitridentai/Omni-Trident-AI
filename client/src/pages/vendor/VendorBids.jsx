import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { bidAPI } from "../../services/api";
import StatusBadge from "../../components/common/StatusBadge";
import PageHeader from "../../components/common/PageHeader";
import Pagination from "../../components/common/Pagination";
import EmptyState from "../../components/common/EmptyState";
import { PageLoader } from "../../components/common/LoadingSpinner";
import {
  formatDate,
  formatDateTime,
  formatCurrency,
} from "../../utils/helpers";
import { TrophyIcon } from "@heroicons/react/24/outline";

const VendorBids = () => {
  const [bids, setBids] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const res = await bidAPI.getMyBids({ page, limit: 15 });
        setBids(res.data.data || []);
        setPagination(res.data.pagination);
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
        eyebrow="YOUR SUBMISSIONS"
        title="My bids"
        description="Track your submissions, pricing and award decisions."
      >
        <Link to="/vendor/tenders" className="btn-secondary">
          Browse tenders
        </Link>
      </PageHeader>

      <div className="card overflow-hidden p-0">
        {loading ? (
          <PageLoader />
        ) : bids.length === 0 ? (
          <EmptyState
            title="No bids yet"
            description="Browse tenders and submit your first bid."
            action={
              <Link to="/vendor/tenders" className="btn-primary">
                Browse Tenders
              </Link>
            }
          />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table
                className="w-full text-sm responsive-table"
                aria-label="Your submitted bids"
              >
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="text-left px-4 py-3 font-medium text-gray-600">
                      Tender
                    </th>
                    <th className="text-right px-4 py-3 font-medium text-gray-600">
                      Unit Price
                    </th>
                    <th className="text-right px-4 py-3 font-medium text-gray-600">
                      Total
                    </th>
                    <th className="text-right px-4 py-3 font-medium text-gray-600">
                      Delivery
                    </th>
                    <th className="text-center px-4 py-3 font-medium text-gray-600">
                      Bid Status
                    </th>
                    <th className="text-center px-4 py-3 font-medium text-gray-600">
                      Tender
                    </th>
                    <th className="text-left px-4 py-3 font-medium text-gray-600">
                      Submitted
                    </th>
                    <th className="text-center px-4 py-3 font-medium text-gray-600">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {bids.map((bid) => (
                    <tr
                      key={bid._id}
                      className={`hover:bg-gray-50 transition-colors ${bid.status === "WINNING" ? "bg-emerald-50" : ""}`}
                    >
                      <td data-label="Tender" className="px-4 py-3">
                        <p className="font-mono text-xs text-blue-700 font-semibold">
                          {bid.tenderId?.referenceNumber}
                        </p>
                        <p className="font-medium text-gray-900 truncate max-w-[180px]">
                          {bid.tenderId?.productName}
                        </p>
                      </td>
                      <td
                        data-label="Unit price"
                        className="px-4 py-3 text-right font-mono"
                      >
                        {formatCurrency(bid.unitPrice)}
                      </td>
                      <td
                        data-label="Total amount"
                        className="px-4 py-3 text-right font-semibold font-mono text-emerald-700"
                      >
                        {formatCurrency(bid.totalAmount)}
                      </td>
                      <td
                        data-label="Delivery"
                        className="px-4 py-3 text-right text-gray-600"
                      >
                        {bid.deliveryTime}d
                      </td>
                      <td
                        data-label="Bid status"
                        className="px-4 py-3 text-center"
                      >
                        <div className="flex flex-col items-center gap-1">
                          <StatusBadge status={bid.status} type="bid" />
                          {bid.status === "WINNING" && (
                            <TrophyIcon className="h-4 w-4 text-yellow-500" />
                          )}
                        </div>
                      </td>
                      <td
                        data-label="Tender status"
                        className="px-4 py-3 text-center"
                      >
                        <StatusBadge
                          status={bid.tenderId?.status}
                          type="tender"
                        />
                      </td>
                      <td
                        data-label="Submitted"
                        className="px-4 py-3 text-xs text-gray-500 whitespace-nowrap"
                      >
                        {formatDate(bid.submittedAt)}
                      </td>
                      <td data-label="Action" className="px-4 py-3 text-center">
                        <Link
                          to={`/vendor/tenders/${bid.tenderId?._id}`}
                          className="text-xs text-blue-600 hover:underline"
                        >
                          View Tender
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination pagination={pagination} onPageChange={setPage} />
          </>
        )}
      </div>
    </div>
  );
};

export default VendorBids;
