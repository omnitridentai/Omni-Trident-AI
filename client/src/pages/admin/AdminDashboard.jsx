import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { tenderAPI, vendorAPI } from "../../services/api";
import DashboardCard from "../../components/common/DashboardCard";
import PageHeader from "../../components/common/PageHeader";
import StatusBadge from "../../components/common/StatusBadge";
import EmptyState from "../../components/common/EmptyState";
import { PageLoader } from "../../components/common/LoadingSpinner";
import { formatDate, formatRelative } from "../../utils/helpers";
import {
  PlusIcon,
  DocumentTextIcon,
  UserGroupIcon,
  ClipboardDocumentListIcon,
  TrophyIcon,
  ClockIcon,
  CheckCircleIcon,
  ExclamationCircleIcon,
  ArrowPathIcon,
} from "@heroicons/react/24/outline";

const ACTION_LABELS = {
  VENDOR_REGISTERED: "Vendor registration received",
  VENDOR_APPROVED: "Vendor approved",
  VENDOR_REJECTED: "Vendor declined",
  VENDOR_SUSPENDED: "Vendor suspended",
  VENDOR_DELETED: "Vendor removed",
  TENDER_CREATED: "Tender created",
  TENDER_PUBLISHED: "Tender published",
  TENDER_CLOSED: "Bidding closed",
  BID_SUBMITTED: "New bid received",
  TENDER_AWARDED: "Tender awarded",
  TENDER_CANCELLED: "Tender cancelled",
};

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [activity, setActivity] = useState([]);
  const [tenders, setTenders] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const load = async () => {
    setLoading(true);
    setFailed(false);
    const results = await Promise.allSettled([
      tenderAPI.getAdminStats(),
      tenderAPI.getRecentActivity(),
      tenderAPI.getAll({ limit: 5 }),
      vendorAPI.getAll({ status: "PENDING", limit: 3 }),
    ]);
    setFailed(results.some((r) => r.status === "rejected"));
    const data = (index) =>
      results[index].status === "fulfilled"
        ? results[index].value.data.data
        : null;
    setStats(data(0));
    setActivity(
      (data(1) || []).filter((log) => ACTION_LABELS[log.action]).slice(0, 6),
    );
    setTenders(data(2) || []);
    setVendors(data(3) || []);
    setLoading(false);
  };
  useEffect(() => {
    load();
  }, []);
  if (loading) return <PageLoader />;
  const stages = [
    {
      label: "Open for bidding",
      count: stats?.activeTenders || 0,
      className: "stage-open",
      to: "/admin/tenders?status=OPEN",
    },
    {
      label: "Ready for review",
      count: stats?.closedTenders || 0,
      className: "stage-review",
      to: "/admin/tenders?status=CLOSED",
    },
    {
      label: "Awarded",
      count: stats?.awardedTenders || 0,
      className: "stage-awarded",
      to: "/admin/awards",
    },
  ];
  const total = stages.reduce((sum, stage) => sum + stage.count, 0);
  return (
    <div className="overview-page">
      <PageHeader
        eyebrow="YOUR WORKSPACE"
        title="Procurement overview"
        description="A clear view of your tenders, vendors and decisions ahead."
      >
        <Link to="/admin/tenders/create" className="btn-primary">
          <PlusIcon />
          Create tender
        </Link>
      </PageHeader>
      {failed && (
        <div role="alert" className="workspace-alert">
          <ExclamationCircleIcon />
          <span>Some information could not be loaded.</span>
          <button type="button" onClick={load}>
            <ArrowPathIcon />
            Try again
          </button>
        </div>
      )}
      <section className="procurement-desk" aria-label="Procurement priorities">
        <div className="desk-intro">
          <span className="desk-caption">PROCUREMENT DESK</span>
          <h2>Keep decisions moving.</h2>
          <p>Review registrations and move closed tenders toward an award.</p>
        </div>
        <Link to="/admin/vendors?status=PENDING" className="desk-task">
          <UserGroupIcon />
          <span>
            <strong>{stats?.pendingVendors ?? "—"}</strong>
            <span>Vendor approvals</span>
          </span>
          <span aria-hidden="true">↗</span>
        </Link>
        <Link to="/admin/tenders?status=CLOSED" className="desk-task">
          <ClipboardDocumentListIcon />
          <span>
            <strong>{stats?.closedTenders ?? "—"}</strong>
            <span>Tenders to review</span>
          </span>
          <span aria-hidden="true">↗</span>
        </Link>
      </section>
      <div className="overview-section-label">
        <h2>Workspace at a glance</h2>
        <span>Current procurement totals</span>
      </div>
      <div className="metrics-grid">
        <DashboardCard
          title="Active tenders"
          value={stats?.activeTenders}
          subtitle="Currently accepting bids"
          icon={<DocumentTextIcon />}
          to="/admin/tenders?status=OPEN"
        />
        <DashboardCard
          title="Bids received"
          value={stats?.totalBids}
          subtitle="Across all procurement tenders"
          icon={<ClipboardDocumentListIcon />}
          to="/admin/tenders"
        />
        <DashboardCard
          title="Registered vendors"
          value={stats?.totalVendors}
          subtitle="Your supplier network"
          icon={<UserGroupIcon />}
          to="/admin/vendors"
        />
        <DashboardCard
          title="Tenders awarded"
          value={stats?.awardedTenders}
          subtitle="Completed award decisions"
          icon={<TrophyIcon />}
          to="/admin/awards"
        />
      </div>
      <div className="overview-columns">
        <div className="overview-primary">
          <section className="panel">
            <div className="panel-heading">
              <div>
                <h2>Tender pipeline</h2>
                <p>From open bidding to award.</p>
              </div>
              <Link to="/admin/tenders" className="text-link">
                All tenders
              </Link>
            </div>
            <div className="pipeline-content">
              <div className="pipeline-total">
                <strong>{total}</strong>
                <span>published tenders tracked</span>
              </div>
              <div className="pipeline-bar" aria-hidden="true">
                {total ? (
                  stages
                    .filter((s) => s.count > 0)
                    .map((stage) => (
                      <span
                        key={stage.label}
                        className={stage.className}
                        style={{ flex: stage.count }}
                      />
                    ))
                ) : (
                  <span className="stage-empty" />
                )}
              </div>
              <div className="pipeline-legend">
                {stages.map((stage) => (
                  <Link to={stage.to} key={stage.label}>
                    <span className={`legend-marker ${stage.className}`} />
                    <span>{stage.label}</span>
                    <strong>{stage.count}</strong>
                  </Link>
                ))}
              </div>
            </div>
          </section>
          <section className="panel">
            <div className="panel-heading">
              <div>
                <h2>Recent tenders</h2>
                <p>The latest procurement activity.</p>
              </div>
              <Link to="/admin/tenders" className="text-link">
                View all
              </Link>
            </div>
            {tenders.length ? (
              <div className="table-scroll">
                <table className="workspace-table responsive-table">
                  <thead>
                    <tr>
                      <th>Tender</th>
                      <th>Status</th>
                      <th>Closing date</th>
                      <th className="table-link-heading">Details</th>
                    </tr>
                  </thead>
                  <tbody>
                    {tenders.map((tender) => (
                      <tr key={tender._id}>
                        <td data-label="Tender">
                          <Link
                            className="record-link"
                            to={`/admin/tenders/${tender._id}`}
                          >
                            <span className="record-reference">
                              {tender.referenceNumber}
                            </span>
                            <strong>{tender.title}</strong>
                            <span>{tender.category}</span>
                          </Link>
                        </td>
                        <td data-label="Status">
                          <StatusBadge status={tender.status} type="tender" />
                        </td>
                        <td data-label="Closing date" className="date-cell">
                          {formatDate(tender.biddingEndDate)}
                        </td>
                        <td data-label="Details">
                          <Link
                            className="table-action"
                            to={`/admin/tenders/${tender._id}`}
                          >
                            View tender
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <EmptyState
                title="No tenders yet"
                description="Create a tender to invite your supplier network to bid."
                action={
                  <Link to="/admin/tenders/create" className="btn-secondary">
                    Create first tender
                  </Link>
                }
              />
            )}
          </section>
        </div>
        <div className="overview-secondary">
          <section className="panel review-panel">
            <div className="panel-heading">
              <div>
                <div className="section-title-line">
                  <h2>Vendor approvals</h2>
                  {stats?.pendingVendors > 0 && (
                    <span className="count-label">{stats.pendingVendors}</span>
                  )}
                </div>
                <p>Registration and payment reviews.</p>
              </div>
              <ClockIcon className="panel-heading-icon" />
            </div>
            {vendors.length ? (
              <div className="review-list">
                {vendors.map((vendor) => (
                  <Link
                    key={vendor._id}
                    to={`/admin/vendors/${vendor._id}`}
                    className="review-item"
                  >
                    <span className="company-avatar">
                      {vendor.companyName?.slice(0, 2).toUpperCase()}
                    </span>
                    <span className="review-copy">
                      <strong>{vendor.companyName}</strong>
                      <span>
                        {vendor.payment?.method
                          ? "Payment & documents to review"
                          : "Company documents to review"}
                      </span>
                    </span>
                    <span className="review-label">Review</span>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="review-clear">
                <CheckCircleIcon />
                <strong>All caught up</strong>
                <p>No vendor registrations are waiting for review.</p>
              </div>
            )}
            <Link
              to="/admin/vendors?status=PENDING"
              className="panel-footer-link"
            >
              Open review queue
            </Link>
          </section>
          <section className="panel">
            <div className="panel-heading">
              <div>
                <h2>Activity feed</h2>
                <p>Recent updates in your workspace.</p>
              </div>
            </div>
            <div className="activity-feed">
              {activity.length ? (
                activity.map((log) => (
                  <div key={log._id} className="activity-entry">
                    <span className="activity-marker">
                      <span />
                    </span>
                    <div>
                      <strong>{ACTION_LABELS[log.action]}</strong>
                      <p>{log.description}</p>
                      <time dateTime={log.timestamp}>
                        {formatRelative(log.timestamp)}
                      </time>
                    </div>
                  </div>
                ))
              ) : (
                <p className="activity-empty">
                  Workspace updates will appear here.
                </p>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
