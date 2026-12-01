import { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { tenderAPI, bidAPI, awardAPI } from "../../services/api";
import StatusBadge from "../../components/common/StatusBadge";
import Modal from "../../components/common/Modal";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import LoadingSpinner, {
  PageLoader,
} from "../../components/common/LoadingSpinner";
import EmptyState from "../../components/common/EmptyState";
import {
  formatDate,
  formatDateTime,
  formatCurrency,
  getErrorMessage,
} from "../../utils/helpers";
import toast from "react-hot-toast";
import {
  ArrowLeftIcon,
  TrophyIcon,
  ChevronUpIcon,
  ChevronDownIcon,
  CheckCircleIcon,
  StopCircleIcon,
  XCircleIcon,
  TrashIcon,
} from "@heroicons/react/24/outline";

const TenderDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [tender, setTender] = useState(null);
  const [bids, setBids] = useState([]);
  const [award, setAward] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("details");
  const [sortField, setSortField] = useState("totalAmount");
  const [sortDir, setSortDir] = useState("asc");
  const [awardModal, setAwardModal] = useState({
    open: false,
    bid: null,
    loading: false,
  });
  const [confirm, setConfirm] = useState({
    open: false,
    type: "",
    loading: false,
  });

  const load = async () => {
    setLoading(true);
    try {
      const [tRes, bRes] = await Promise.all([
        tenderAPI.getById(id),
        bidAPI.getForTender(id),
      ]);
      setTender(tRes.data.data.tender);
      setBids(bRes.data.data.bids || []);

      try {
        const aRes = await awardAPI.getForTender(id);
        setAward(aRes.data.data);
      } catch {
        /* no award yet */
      }
    } catch (err) {
      toast.error("Failed to load tender details.");
      navigate("/admin/tenders");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [id]);

  const handleConfirmAction = async () => {
    const { type } = confirm;
    setConfirm((c) => ({ ...c, loading: true }));
    try {
      if (type === "close") await tenderAPI.close(id);
      if (type === "cancel") await tenderAPI.cancel(id);
      if (type === "delete") {
        await tenderAPI.delete(id);
        toast.success("Tender deleted successfully.");
        navigate("/admin/tenders");
        return;
      }
      toast.success(`Tender ${type === "close" ? "closed" : "cancelled"}.`);
      setConfirm({ open: false, type: "", loading: false });
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
      setConfirm((c) => ({ ...c, loading: false }));
    }
  };

  const handleAward = async () => {
    setAwardModal((m) => ({ ...m, loading: true }));
    try {
      await awardAPI.award(id, { bidId: awardModal.bid._id, remarks: "" });
      toast.success("Tender awarded successfully!");
      setAwardModal({ open: false, bid: null, loading: false });
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
      setAwardModal((m) => ({ ...m, loading: false }));
    }
  };

  const sortedBids = [...bids].sort((a, b) => {
    const aVal =
      sortField === "companyName"
        ? a.vendorProfile?.companyName || ""
        : a[sortField] || 0;
    const bVal =
      sortField === "companyName"
        ? b.vendorProfile?.companyName || ""
        : b[sortField] || 0;
    if (sortDir === "asc") return aVal > bVal ? 1 : -1;
    return aVal < bVal ? 1 : -1;
  });

  const lowestBidId =
    bids.length > 0
      ? bids.reduce(
          (min, b) => (b.totalAmount < min.totalAmount ? b : min),
          bids[0],
        )?._id
      : null;

  const SortButton = ({ field, label }) => (
    <button
      className="flex items-center gap-1 font-medium hover:text-blue-700"
      onClick={() => {
        setSortField(field);
        setSortDir(sortField === field && sortDir === "asc" ? "desc" : "asc");
      }}
    >
      {label}
      {sortField === field ? (
        sortDir === "asc" ? (
          <ChevronUpIcon className="h-3 w-3" />
        ) : (
          <ChevronDownIcon className="h-3 w-3" />
        )
      ) : null}
    </button>
  );

  if (loading) return <PageLoader />;
  if (!tender) return null;

  const canClose = ["PUBLISHED", "OPEN"].includes(tender.status);
  const canCancel = !["AWARDED", "CANCELLED"].includes(tender.status);
  const canAward = ["CLOSED", "UNDER_REVIEW"].includes(tender.status) && !award;
  const canDelete =
    ["DRAFT", "CANCELLED"].includes(tender.status) && bids.length === 0;

  return (
    <div className="max-w-6xl mx-auto">
      {/* Header */}
      <div className="detail-page-heading">
        <div className="flex items-center gap-3">
          <Link
            to="/admin/tenders"
            aria-label="Back to tenders"
            className="icon-button"
          >
            <ArrowLeftIcon className="h-4 w-4 text-gray-500" />
          </Link>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-xl font-bold text-gray-900">
                {tender.title}
              </h1>
              <StatusBadge status={tender.status} type="tender" />
            </div>
            <p className="text-sm font-mono text-blue-600 mt-0.5">
              {tender.referenceNumber}
            </p>
          </div>
        </div>
        <div className="flex gap-2 flex-wrap">
          {canClose && (
            <button
              onClick={() =>
                setConfirm({ open: true, type: "close", loading: false })
              }
              className="btn-secondary flex items-center gap-1"
            >
              <StopCircleIcon className="h-4 w-4" /> End Bidding
            </button>
          )}
          {canCancel && (
            <button
              onClick={() =>
                setConfirm({ open: true, type: "cancel", loading: false })
              }
              className="btn-danger flex items-center gap-1"
            >
              <XCircleIcon className="h-4 w-4" /> Cancel
            </button>
          )}
          {canDelete && (
            <button
              onClick={() =>
                setConfirm({ open: true, type: "delete", loading: false })
              }
              className="btn-danger flex items-center gap-1"
            >
              <TrashIcon className="h-4 w-4" /> Delete
            </button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div
        className="detail-tabs"
        role="tablist"
        aria-label="Tender information"
      >
        {["details", "bids"].map((t) => (
          <button
            key={t}
            role="tab"
            aria-selected={activeTab === t}
            onClick={() => setActiveTab(t)}
            className={`px-4 py-2 text-sm font-medium transition-colors capitalize ${
              activeTab === t
                ? "border-b-2 border-blue-700 text-blue-700"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            {t === "bids" ? `Bids (${bids.length})` : t}
          </button>
        ))}
      </div>

      {/* Details Tab */}
      {activeTab === "details" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            <div className="card">
              <h2 className="text-base font-semibold text-gray-900 mb-4">
                Tender Details
              </h2>
              <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
                <div>
                  <dt className="text-gray-500">Product</dt>
                  <dd className="font-medium text-gray-900">
                    {tender.productName}
                  </dd>
                </div>
                <div>
                  <dt className="text-gray-500">Category</dt>
                  <dd className="font-medium">{tender.category}</dd>
                </div>
                <div>
                  <dt className="text-gray-500">Quantity</dt>
                  <dd className="font-medium">
                    {tender.quantity?.toLocaleString()} {tender.unit}
                  </dd>
                </div>
                <div>
                  <dt className="text-gray-500">Currency</dt>
                  <dd className="font-medium">{tender.currency}</dd>
                </div>
                <div>
                  <dt className="text-gray-500">Delivery Location</dt>
                  <dd className="font-medium">{tender.deliveryLocation}</dd>
                </div>
                <div>
                  <dt className="text-gray-500">Delivery Deadline</dt>
                  <dd className="font-medium">
                    {formatDate(tender.deliveryDeadline)}
                  </dd>
                </div>
                {tender.referenceRate && (
                  <div>
                    <dt className="text-gray-500">Reference Rate</dt>
                    <dd className="font-medium">
                      {formatCurrency(tender.referenceRate, tender.currency)}
                    </dd>
                  </div>
                )}
                <div>
                  <dt className="text-gray-500">Tax Included</dt>
                  <dd className="font-medium">
                    {tender.taxIncluded ? "Yes" : "No"}
                  </dd>
                </div>
                <div>
                  <dt className="text-gray-500">Delivery Charges Included</dt>
                  <dd className="font-medium">
                    {tender.deliveryChargesIncluded ? "Yes" : "No"}
                  </dd>
                </div>
              </dl>
            </div>
            <div className="card">
              <h3 className="text-sm font-semibold text-gray-900 mb-2">
                Description
              </h3>
              <p className="text-sm text-gray-600 whitespace-pre-wrap">
                {tender.description}
              </p>
              {tender.specifications && (
                <>
                  <h3 className="text-sm font-semibold text-gray-900 mt-4 mb-2">
                    Specifications
                  </h3>
                  <p className="text-sm text-gray-600 whitespace-pre-wrap">
                    {tender.specifications}
                  </p>
                </>
              )}
              {tender.termsAndConditions && (
                <>
                  <h3 className="text-sm font-semibold text-gray-900 mt-4 mb-2">
                    Terms & Conditions
                  </h3>
                  <p className="text-sm text-gray-600 whitespace-pre-wrap">
                    {tender.termsAndConditions}
                  </p>
                </>
              )}
            </div>
          </div>
          <div className="space-y-4">
            <div className="card">
              <h2 className="text-base font-semibold text-gray-900 mb-4">
                Timeline
              </h2>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-500">Created</span>
                  <span className="font-medium">
                    {formatDate(tender.createdAt)}
                  </span>
                </div>
                {tender.publishedAt && (
                  <div className="flex justify-between">
                    <span className="text-gray-500">Published</span>
                    <span className="font-medium">
                      {formatDate(tender.publishedAt)}
                    </span>
                  </div>
                )}
                {tender.biddingStartDate && (
                  <div className="flex justify-between">
                    <span className="text-gray-500">Bidding Opens</span>
                    <span className="font-medium">
                      {formatDateTime(tender.biddingStartDate)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-gray-500">Bidding Closes</span>
                  <span className="font-medium text-red-600">
                    {formatDateTime(tender.biddingEndDate)}
                  </span>
                </div>
                {tender.closedAt && (
                  <div className="flex justify-between">
                    <span className="text-gray-500">Closed At</span>
                    <span className="font-medium">
                      {formatDateTime(tender.closedAt)}
                    </span>
                  </div>
                )}
              </div>
            </div>
            {award && (
              <div className="card border-emerald-200 bg-emerald-50">
                <div className="flex items-center gap-2 mb-3">
                  <TrophyIcon className="h-5 w-5 text-emerald-600" />
                  <h2 className="text-base font-semibold text-emerald-800">
                    Award
                  </h2>
                </div>
                <div className="space-y-2 text-sm">
                  <div>
                    <span className="text-gray-500">Vendor: </span>
                    <span className="font-semibold">
                      {award.vendorProfile?.companyName || award.vendorId?.name}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-500">Amount: </span>
                    <span className="font-semibold text-emerald-700">
                      {formatCurrency(award.awardAmount, tender.currency)}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-500">Awarded: </span>
                    <span className="font-medium">
                      {formatDate(award.awardedAt)}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Bids Tab */}
      {activeTab === "bids" && (
        <div>
          {canAward && bids.length > 0 && (
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-4 flex items-center justify-between">
              <p className="text-sm text-blue-700">
                <strong>Bidding is closed.</strong> Review and select a winning
                vendor.
              </p>
            </div>
          )}
          {bids.length === 0 ? (
            <EmptyState
              title="No bids yet"
              description="No vendors have submitted bids for this tender."
            />
          ) : (
            <div className="card overflow-hidden p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="text-left px-4 py-3 text-gray-600 font-medium">
                        <SortButton field="companyName" label="Vendor" />
                      </th>
                      <th className="text-right px-4 py-3 text-gray-600 font-medium">
                        <SortButton field="unitPrice" label="Unit Price" />
                      </th>
                      <th className="text-right px-4 py-3 text-gray-600 font-medium">
                        VAT
                      </th>
                      <th className="text-right px-4 py-3 text-gray-600 font-medium">
                        Delivery
                      </th>
                      <th className="text-right px-4 py-3 text-gray-600 font-medium">
                        <SortButton field="totalAmount" label="Total" />
                      </th>
                      <th className="text-right px-4 py-3 text-gray-600 font-medium">
                        <SortButton
                          field="deliveryTime"
                          label="Delivery Time"
                        />
                      </th>
                      <th className="text-center px-4 py-3 text-gray-600 font-medium">
                        Status
                      </th>
                      {canAward && (
                        <th className="text-center px-4 py-3 text-gray-600 font-medium">
                          Award
                        </th>
                      )}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {sortedBids.map((bid) => {
                      const isLowest = bid._id === lowestBidId;
                      return (
                        <tr
                          key={bid._id}
                          className={`hover:bg-gray-50 transition-colors ${isLowest ? "bg-emerald-50" : ""}`}
                        >
                          <td className="px-4 py-3">
                            <p className="font-medium text-gray-900">
                              {bid.vendorProfile?.companyName ||
                                bid.vendorId?.name ||
                                "—"}
                            </p>
                            <p className="text-xs text-gray-400">
                              {bid.vendorId?.email}
                            </p>
                            {isLowest && (
                              <span className="text-xs text-emerald-600 font-semibold">
                                ★ Lowest Price
                              </span>
                            )}
                          </td>
                          <td className="px-4 py-3 text-right font-mono">
                            {formatCurrency(bid.unitPrice, tender.currency)}
                          </td>
                          <td className="px-4 py-3 text-right font-mono">
                            {formatCurrency(bid.vat, tender.currency)}
                          </td>
                          <td className="px-4 py-3 text-right font-mono">
                            {formatCurrency(
                              bid.deliveryCharge,
                              tender.currency,
                            )}
                          </td>
                          <td className="px-4 py-3 text-right font-semibold font-mono">
                            {formatCurrency(bid.totalAmount, tender.currency)}
                          </td>
                          <td className="px-4 py-3 text-right">
                            {bid.deliveryTime} days
                          </td>
                          <td className="px-4 py-3 text-center">
                            <StatusBadge status={bid.status} type="bid" />
                          </td>
                          {canAward && (
                            <td className="px-4 py-3 text-center">
                              <button
                                onClick={() =>
                                  setAwardModal({
                                    open: true,
                                    bid,
                                    loading: false,
                                  })
                                }
                                className="btn-success flex items-center gap-1 text-xs mx-auto"
                              >
                                <TrophyIcon className="h-3 w-3" /> Award
                              </button>
                            </td>
                          )}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Award Confirmation Modal */}
      <Modal
        isOpen={awardModal.open}
        onClose={() =>
          setAwardModal({ open: false, bid: null, loading: false })
        }
        title="Award Tender"
        size="md"
      >
        {awardModal.bid && (
          <div className="p-6">
            <div className="bg-gray-50 rounded-xl p-4 mb-6">
              <p className="text-sm text-gray-500">Tender</p>
              <p className="font-semibold text-gray-900">{tender.title}</p>
              <p className="text-xs font-mono text-blue-600">
                {tender.referenceNumber}
              </p>
              <hr className="my-3" />
              <p className="text-sm text-gray-500">Selected Vendor</p>
              <p className="font-semibold text-gray-900">
                {awardModal.bid.vendorProfile?.companyName ||
                  awardModal.bid.vendorId?.name}
              </p>
              <p className="text-sm text-gray-500 mt-2">Bid Amount</p>
              <p className="font-semibold text-emerald-700 text-lg">
                {formatCurrency(awardModal.bid.totalAmount, tender.currency)}
              </p>
              <p className="text-sm text-gray-500 mt-2">Delivery Time</p>
              <p className="font-semibold">
                {awardModal.bid.deliveryTime} days
              </p>
            </div>
            <p className="text-sm text-gray-500 mb-6">
              Awarding this tender will mark this vendor as the winner and
              notify all participating vendors of the outcome.
            </p>
            <div className="flex gap-3 justify-end">
              <button
                className="btn-secondary"
                onClick={() =>
                  setAwardModal({ open: false, bid: null, loading: false })
                }
                disabled={awardModal.loading}
              >
                Cancel
              </button>
              <button
                className="btn-success flex items-center gap-2"
                onClick={handleAward}
                disabled={awardModal.loading}
              >
                {awardModal.loading ? (
                  <LoadingSpinner size="sm" />
                ) : (
                  <>
                    <TrophyIcon className="h-4 w-4" /> Confirm Award
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        isOpen={confirm.open}
        onClose={() => setConfirm({ open: false, type: "", loading: false })}
        onConfirm={handleConfirmAction}
        title={
          confirm.type === "close"
            ? "End Bidding"
            : confirm.type === "delete"
              ? "Delete Tender"
              : "Cancel Tender"
        }
        message={
          confirm.type === "close"
            ? "Are you sure you want to end bidding for this tender? Vendors will no longer be able to submit or modify bids."
            : confirm.type === "delete"
              ? "Are you sure you want to permanently delete this tender? This action cannot be undone and will remove all tender data."
              : "Are you sure you want to cancel this tender? This action cannot be undone."
        }
        confirmText={
          confirm.type === "close"
            ? "End Bidding Now"
            : confirm.type === "delete"
              ? "Delete Tender"
              : "Cancel Tender"
        }
        loading={confirm.loading}
      />
    </div>
  );
};

export default TenderDetail;
