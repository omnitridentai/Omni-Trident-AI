import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { tenderAPI, bidAPI } from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import PageHeader from "../../components/common/PageHeader";
import DashboardCard from "../../components/common/DashboardCard";
import StatusBadge from "../../components/common/StatusBadge";
import CountdownTimer from "../../components/common/CountdownTimer";
import EmptyState from "../../components/common/EmptyState";
import { PageLoader } from "../../components/common/LoadingSpinner";
import { formatDate, formatCurrency } from "../../utils/helpers";
import {
  DocumentTextIcon,
  ClipboardDocumentListIcon,
  TrophyIcon,
  ClockIcon,
  BuildingOffice2Icon,
  ExclamationCircleIcon,
  ArrowPathIcon,
} from "@heroicons/react/24/outline";

export default function VendorDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [tenders, setTenders] = useState([]);
  const [recentBids, setRecentBids] = useState([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const load = async () => {
    setLoading(true);
    setFailed(false);
    const results = await Promise.allSettled([
      tenderAPI.getVendorStats(),
      tenderAPI.getAll({ status: "OPEN", limit: 5 }),
      bidAPI.getMyBids({ limit: 4 }),
    ]);
    setFailed(results.some((r) => r.status === "rejected"));
    const data = (index) =>
      results[index].status === "fulfilled"
        ? results[index].value.data.data
        : null;
    setStats(data(0));
    setTenders(data(1) || []);
    setRecentBids(data(2) || []);
    setLoading(false);
  };
  useEffect(() => {
    load();
  }, []);
  if (loading) return <PageLoader />;
  return (
    <div className="overview-page">
      <PageHeader
        eyebrow="YOUR WORKSPACE"
        title="Vendor overview"
        description={`Welcome back, ${user?.companyName || user?.name || "partner"}. Here is where things stand.`}
      >
        <Link to="/vendor/tenders" className="btn-primary">
          <DocumentTextIcon />
          Browse tenders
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
      <section
        className="procurement-desk vendor-desk"
        aria-label="Vendor priorities"
      >
        <div className="desk-intro">
          <span className="desk-caption">YOUR NEXT OPPORTUNITY</span>
          <h2>Stay ready for the next tender.</h2>
          <p>
            Explore open requirements and keep your company information current.
          </p>
        </div>
        <Link to="/vendor/tenders" className="desk-task">
          <ClockIcon />
          <span>
            <strong>{stats?.closingSoon ?? "—"}</strong>
            <span>Closing within 48 hours</span>
          </span>
          <span aria-hidden="true">↗</span>
        </Link>
        <Link to="/vendor/profile" className="desk-task desk-profile">
          <BuildingOffice2Icon />
          <span>
            <strong>Company profile</strong>
            <span>Review your details</span>
          </span>
          <span aria-hidden="true">↗</span>
        </Link>
      </section>
      <div className="overview-section-label">
        <h2>Your bidding activity</h2>
        <span>Current workspace totals</span>
      </div>
      <div className="metrics-grid">
        <DashboardCard
          title="Available tenders"
          value={stats?.availableTenders}
          subtitle="Open procurement opportunities"
          icon={<DocumentTextIcon />}
          to="/vendor/tenders"
        />
        <DashboardCard
          title="Active bids"
          value={stats?.activeBids}
          subtitle={`${stats?.submittedBids ?? "—"} bids submitted in total`}
          icon={<ClipboardDocumentListIcon />}
          to="/vendor/bids"
        />
        <DashboardCard
          title="Tenders won"
          value={stats?.wonTenders}
          subtitle="Your awarded opportunities"
          icon={<TrophyIcon />}
          to="/vendor/bids"
        />
        <DashboardCard
          title="Closing soon"
          value={stats?.closingSoon}
          subtitle="Bidding ends within 48 hours"
          icon={<ClockIcon />}
          to="/vendor/tenders"
          color="yellow"
        />
      </div>
      <div className="overview-columns">
        <div className="overview-primary">
          <section className="panel">
            <div className="panel-heading">
              <div>
                <h2>Open opportunities</h2>
                <p>Find the next tender for your business.</p>
              </div>
              <Link to="/vendor/tenders" className="text-link">
                View all
              </Link>
            </div>
            {tenders.length ? (
              <div className="opportunity-list">
                {tenders.map((tender) => (
                  <div key={tender._id} className="opportunity-item">
                    <div className="opportunity-icon">
                      <DocumentTextIcon />
                    </div>
                    <div className="opportunity-copy">
                      <div className="opportunity-reference">
                        <span>{tender.referenceNumber}</span>
                        <StatusBadge status={tender.status} type="tender" />
                      </div>
                      <Link
                        className="opportunity-title"
                        to={`/vendor/tenders/${tender._id}`}
                      >
                        {tender.title}
                      </Link>
                      <p>
                        {tender.quantity?.toLocaleString()} {tender.unit} ·{" "}
                        {tender.category}
                      </p>
                      <div className="opportunity-deadline">
                        <ClockIcon />
                        <span>Closes {formatDate(tender.biddingEndDate)}</span>
                        <CountdownTimer endDate={tender.biddingEndDate} />
                      </div>
                    </div>
                    <Link
                      to={`/vendor/tenders/${tender._id}`}
                      className="btn-secondary opportunity-action"
                    >
                      View tender
                    </Link>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState
                title="No open tenders"
                description="New procurement opportunities will appear here when bidding opens."
              />
            )}
          </section>
        </div>
        <div className="overview-secondary">
          <section className="panel">
            <div className="panel-heading">
              <div>
                <h2>Recent bids</h2>
                <p>Your latest submissions.</p>
              </div>
              <Link to="/vendor/bids" className="text-link">
                View all
              </Link>
            </div>
            {recentBids.length ? (
              <div className="recent-bid-list">
                {recentBids.map((bid) => (
                  <Link
                    key={bid._id}
                    to={`/vendor/tenders/${bid.tenderId?._id}`}
                    className="recent-bid"
                  >
                    <div className="recent-bid-heading">
                      <span className="record-reference">
                        {bid.tenderId?.referenceNumber}
                      </span>
                      <StatusBadge status={bid.status} type="bid" />
                    </div>
                    <strong>
                      {bid.tenderId?.productName || bid.tenderId?.title}
                    </strong>
                    <div className="recent-bid-footer">
                      <span>{formatCurrency(bid.totalAmount)}</span>
                      <time>{formatDate(bid.submittedAt)}</time>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <EmptyState
                title="No bids yet"
                description="Your tender submissions and their progress will appear here."
              />
            )}
          </section>
          <section className="company-summary">
            <span className="company-summary-icon">
              <BuildingOffice2Icon />
            </span>
            <h2>Your company profile</h2>
            <p>
              Keep your contact information and product categories up to date.
            </p>
            <Link to="/vendor/profile" className="btn-secondary">
              Manage profile
            </Link>
          </section>
        </div>
      </div>
    </div>
  );
}
