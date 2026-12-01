import { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { tenderAPI, bidAPI, awardAPI } from "../../services/api";
import RecordTabs from "../../components/common/RecordTabs";
import {
  TenderSummary,
  TenderContent,
  TenderTimeline,
} from "../../components/common/TenderInformation";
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
      type="button"
      aria-label={`${label}: sort ${sortField === field && sortDir === "asc" ? "descending" : "ascending"}`}
      className="flex items-center gap-1 font-medium hover:text-blue-700"
      onClick={() => {
        setSortField(field);
        setSortDir(sortField === field && sortDir === "asc" ? "desc" : "asc");
      }}
    >
      {label}
      {sortField === field ? (
        sortDir === "asc" ? (
          <ChevronUpIcon className="h-3 w-3" aria-hidden="true" />
        ) : (
          <ChevronDownIcon className="h-3 w-3" aria-hidden="true" />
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
    <div className="record-page tender-record-page">
      {/* Header */}
      <div className="detail-page-heading tender-record-heading">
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
              <StopCircleIcon className="h-4 w-4" /> End bidding
            </button>
          )}
          {canCancel && (
            <button
              onClick={() =>
                setConfirm({ open: true, type: "cancel", loading: false })
              }
              className="btn-danger flex items-center gap-1"
            >
              <XCircleIcon className="h-4 w-4" /> Cancel tender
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

      <TenderSummary tender={tender} />
      <div
        className={`tender-layout ${activeTab === "bids" ? "tender-layout-wide" : ""}`}
      >
        <div className="tender-main">
          <RecordTabs
            activeTab={activeTab}
            onChange={setActiveTab}
            label="Tender information"
            tabs={[
              {
                id: "details",
                label: "Overview",
                content: <TenderContent tender={tender} showReferenceRate />,
              },
              {
                id: "requirements",
                label: "Specifications",
                content: <TenderContent tender={tender} view="requirements" />,
              },
              {
                id: "terms",
                label: "Terms & conditions",
                content: <TenderContent tender={tender} view="terms" />,
              },
              {
                id: "bids",
                label: "Vendor bids",
                count: bids.length,
                content: (
                  <div>
                    {canAward && bids.length > 0 && (
                      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-4 flex items-center justify-between">
                        <p className="text-sm text-blue-700">
                          <strong>Bidding is closed.</strong> Review and select
                          a winning vendor.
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
                                <th
                                  scope="col"
                                  aria-sort={
                                    sortField === "companyName"
                                      ? sortDir === "asc"
                                        ? "ascending"
                                        : "descending"
                                      : "none"
                                  }
                                  className="text-left px-4 py-3 text-gray-600 font-medium"
                                >
                                  <SortButton
                                    field="companyName"
                                    label="Vendor"
                                  />
                                </th>
                                <th
                                  scope="col"
                                  aria-sort={
                                    sortField === "unitPrice"
                                      ? sortDir === "asc"
                                        ? "ascending"
                                        : "descending"
                                      : "none"
                                  }
                                  className="text-right px-4 py-3 text-gray-600 font-medium"
                                >
                                  <SortButton
                                    field="unitPrice"
                                    label="Unit Price"
                                  />
                                </th>
                                <th className="text-right px-4 py-3 text-gray-600 font-medium">
                                  VAT
                                </th>
                                <th className="text-right px-4 py-3 text-gray-600 font-medium">
                                  Delivery
                                </th>
                                <th
                                  scope="col"
                                  aria-sort={
                                    sortField === "totalAmount"
                                      ? sortDir === "asc"
                                        ? "ascending"
                                        : "descending"
                                      : "none"
                                  }
                                  className="text-right px-4 py-3 text-gray-600 font-medium"
                                >
                                  <SortButton
                                    field="totalAmount"
                                    label="Total"
                                  />
                                </th>
                                <th
                                  scope="col"
                                  aria-sort={
                                    sortField === "deliveryTime"
                                      ? sortDir === "asc"
                                        ? "ascending"
                                        : "descending"
                                      : "none"
                                  }
                                  className="text-right px-4 py-3 text-gray-600 font-medium"
                                >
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
                                      {formatCurrency(
                                        bid.unitPrice,
                                        tender.currency,
                                      )}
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
                                      {formatCurrency(
                                        bid.totalAmount,
                                        tender.currency,
                                      )}
                                    </td>
                                    <td className="px-4 py-3 text-right">
                                      {bid.deliveryTime} days
                                    </td>
                                    <td className="px-4 py-3 text-center">
                                      <StatusBadge
                                        status={bid.status}
                                        type="bid"
                                      />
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
                                          <TrophyIcon className="h-3 w-3" />{" "}
                                          Award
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
                ),
              },
            ]}
          />
        </div>
        <aside className="tender-aside" hidden={activeTab === "bids"}>
          <TenderTimeline tender={tender} />
          {award && (
            <section className="award-summary">
              <TrophyIcon />
              <p className="page-eyebrow">TENDER AWARDED</p>
              <h2>
                {award.vendorProfile?.companyName || award.vendorId?.name}
              </h2>
              <strong>
                {formatCurrency(award.awardAmount, tender.currency)}
              </strong>
              <p>Awarded {formatDate(award.awardedAt)}</p>
            </section>
          )}
        </aside>
      </div>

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
            ? "End bidding"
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
            ? "End bidding Now"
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
