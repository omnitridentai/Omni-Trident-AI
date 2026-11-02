import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { tenderAPI, bidAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import DashboardCard from '../../components/common/DashboardCard';
import { ProcurementBanner } from '../../components/common/HospitalBrand';
import StatusBadge from '../../components/common/StatusBadge';
import CountdownTimer from '../../components/common/CountdownTimer';
import EmptyState from '../../components/common/EmptyState';
import { PageLoader } from '../../components/common/LoadingSpinner';
import { formatDate, formatCurrency } from '../../utils/helpers';
import {
  DocumentTextIcon, ClipboardDocumentListIcon, TrophyIcon,
  ClockIcon, CheckCircleIcon,
} from '@heroicons/react/24/outline';

const VendorDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [tenders, setTenders] = useState([]);
  const [recentBids, setRecentBids] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [statsRes, tendersRes, bidsRes] = await Promise.all([
          tenderAPI.getVendorStats(),
          tenderAPI.getAll({ status: 'OPEN', limit: 6 }),
          bidAPI.getMyBids({ limit: 5 }),
        ]);
        setStats(statsRes.data.data);
        setTenders(tendersRes.data.data || []);
        setRecentBids(bidsRes.data.data || []);
      } catch { /* silent */ }
      finally { setLoading(false); }
    };
    load();
  }, []);

  if (loading) return <PageLoader />;

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Welcome, {user?.companyName || user?.name}!</h1>
        <p className="text-gray-500 text-sm mt-1">HAMS Hospital Nepal Vendor Dashboard</p>
      </div>

      <ProcurementBanner />

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
        <DashboardCard title="Available Tenders" value={stats?.availableTenders} icon={<DocumentTextIcon className="h-5 w-5" />} color="blue" />
        <DashboardCard title="Active Bids" value={stats?.activeBids} icon={<ClipboardDocumentListIcon className="h-5 w-5" />} color="green" />
        <DashboardCard title="Submitted Bids" value={stats?.submittedBids} icon={<CheckCircleIcon className="h-5 w-5" />} color="gray" />
        <DashboardCard title="Won Tenders" value={stats?.wonTenders} icon={<TrophyIcon className="h-5 w-5" />} color="yellow" />
        <DashboardCard title="Closing Soon" value={stats?.closingSoon} icon={<ClockIcon className="h-5 w-5" />} color="red" subtitle="within 48 hours" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Open Tenders */}
        <div className="lg:col-span-2">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-semibold text-gray-900">Open Tenders</h2>
            <Link to="/vendor/tenders" className="text-sm text-blue-600 hover:underline">View all →</Link>
          </div>
          {tenders.length === 0 ? (
            <EmptyState icon="📋" title="No open tenders" description="New tenders will appear here." />
          ) : (
            <div className="space-y-3">
              {tenders.map((t) => (
                <div key={t._id} className="card hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-mono text-xs text-blue-600 font-semibold">{t.referenceNumber}</span>
                        <StatusBadge status={t.status} type="tender" />
                      </div>
                      <h3 className="font-semibold text-gray-900 truncate">{t.title}</h3>
                      <p className="text-sm text-gray-500 mt-1">
                        {t.productName} · {t.quantity?.toLocaleString()} {t.unit}
                      </p>
                      <div className="flex items-center gap-2 mt-2">
                        <CountdownTimer endDate={t.biddingEndDate} />
                      </div>
                    </div>
                    <Link to={`/vendor/tenders/${t._id}`} className="btn-primary text-sm flex-shrink-0">
                      View
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Bids */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-semibold text-gray-900">Recent Bids</h2>
            <Link to="/vendor/bids" className="text-sm text-blue-600 hover:underline">View all →</Link>
          </div>
          {recentBids.length === 0 ? (
            <EmptyState icon="📝" title="No bids yet" description="Submit your first bid on an open tender." />
          ) : (
            <div className="space-y-3">
              {recentBids.map((bid) => (
                <div key={bid._id} className="card p-4">
                  <div className="flex items-start justify-between">
                    <div className="min-w-0 flex-1">
                      <p className="font-mono text-xs text-blue-600 font-semibold">{bid.tenderId?.referenceNumber}</p>
                      <p className="text-sm font-medium text-gray-800 truncate">{bid.tenderId?.productName}</p>
                      <p className="text-sm font-semibold text-emerald-700 mt-1">{formatCurrency(bid.totalAmount)}</p>
                    </div>
                    <StatusBadge status={bid.status} type="bid" />
                  </div>
                  {bid.status === 'WINNING' && (
                    <div className="mt-2 flex items-center gap-1 text-emerald-600 text-xs font-semibold">
                      <TrophyIcon className="h-3.5 w-3.5" /> You won this tender!
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default VendorDashboard;
