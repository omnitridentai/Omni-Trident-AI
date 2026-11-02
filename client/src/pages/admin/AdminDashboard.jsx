import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { tenderAPI } from '../../services/api';
import DashboardCard from '../../components/common/DashboardCard';
import { ProcurementBanner } from '../../components/common/HospitalBrand';
import StatusBadge from '../../components/common/StatusBadge';
import { PageLoader } from '../../components/common/LoadingSpinner';
import { formatDateTime, truncate } from '../../utils/helpers';
import {
  UserGroupIcon, DocumentTextIcon, ClipboardDocumentCheckIcon,
  TrophyIcon, ShieldExclamationIcon, ChartBarIcon,
} from '@heroicons/react/24/outline';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [activity, setActivity] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [statsRes, activityRes] = await Promise.all([
          tenderAPI.getAdminStats(),
          tenderAPI.getRecentActivity(),
        ]);
        setStats(statsRes.data.data);
        setActivity(activityRes.data.data || []);
      } catch { /* silent */ }
      finally { setLoading(false); }
    };
    load();
  }, []);

  if (loading) return <PageLoader />;

  const ACTION_LABELS = {
    VENDOR_REGISTERED: 'Vendor Registered',
    VENDOR_APPROVED: 'Vendor Approved',
    VENDOR_REJECTED: 'Vendor Rejected',
    TENDER_CREATED: 'Tender Created',
    TENDER_PUBLISHED: 'Tender Published',
    TENDER_CLOSED: 'Tender Closed',
    BID_SUBMITTED: 'Bid Submitted',
    TENDER_AWARDED: 'Tender Awarded',
    TENDER_CANCELLED: 'Tender Cancelled',
    USER_LOGIN: 'User Login',
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
        <p className="text-gray-500 text-sm mt-1">HAMS Hospital Nepal — Procurement Overview</p>
      </div>

      <ProcurementBanner admin />

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 mb-8">
        <DashboardCard title="Total Vendors" value={stats?.totalVendors} icon={<UserGroupIcon className="h-5 w-5" />} color="blue" />
        <DashboardCard title="Pending Approval" value={stats?.pendingVendors} icon={<ShieldExclamationIcon className="h-5 w-5" />} color="yellow" />
        <DashboardCard title="Active Tenders" value={stats?.activeTenders} icon={<DocumentTextIcon className="h-5 w-5" />} color="green" />
        <DashboardCard title="Closed Tenders" value={stats?.closedTenders} icon={<ClipboardDocumentCheckIcon className="h-5 w-5" />} color="gray" />
        <DashboardCard title="Total Bids" value={stats?.totalBids} icon={<ChartBarIcon className="h-5 w-5" />} color="purple" />
        <DashboardCard title="Awarded" value={stats?.awardedTenders} icon={<TrophyIcon className="h-5 w-5" />} color="green" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Quick Actions */}
        <div className="card">
          <h2 className="text-base font-semibold text-gray-900 mb-4">Quick Actions</h2>
          <div className="grid grid-cols-2 gap-3">
            <Link to="/admin/tenders/create" className="flex flex-col items-center justify-center gap-2 p-4 rounded-xl border-2 border-dashed border-blue-200 hover:border-blue-400 hover:bg-blue-50 transition-colors text-center">
              <DocumentTextIcon className="h-6 w-6 text-blue-600" />
              <span className="text-sm font-medium text-blue-700">Create Tender</span>
            </Link>
            <Link to="/admin/vendors?status=PENDING" className="flex flex-col items-center justify-center gap-2 p-4 rounded-xl border-2 border-dashed border-yellow-200 hover:border-yellow-400 hover:bg-yellow-50 transition-colors text-center">
              <ShieldExclamationIcon className="h-6 w-6 text-yellow-600" />
              <span className="text-sm font-medium text-yellow-700">Review Vendors</span>
              {stats?.pendingVendors > 0 && (
                <span className="text-xs bg-yellow-500 text-white rounded-full px-2">{stats.pendingVendors} pending</span>
              )}
            </Link>
            <Link to="/admin/tenders?status=CLOSED" className="flex flex-col items-center justify-center gap-2 p-4 rounded-xl border-2 border-dashed border-gray-200 hover:border-gray-400 hover:bg-gray-50 transition-colors text-center">
              <ClipboardDocumentCheckIcon className="h-6 w-6 text-gray-500" />
              <span className="text-sm font-medium text-gray-700">Review Bids</span>
            </Link>
            <Link to="/admin/awards" className="flex flex-col items-center justify-center gap-2 p-4 rounded-xl border-2 border-dashed border-emerald-200 hover:border-emerald-400 hover:bg-emerald-50 transition-colors text-center">
              <TrophyIcon className="h-6 w-6 text-emerald-600" />
              <span className="text-sm font-medium text-emerald-700">View Awards</span>
            </Link>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="card overflow-hidden">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-gray-900">Recent Activity</h2>
          </div>
          <div className="space-y-3 max-h-64 overflow-y-auto">
            {activity.length === 0 && (
              <p className="text-sm text-gray-400 text-center py-6">No recent activity.</p>
            )}
            {activity.map((log) => (
              <div key={log._id} className="flex items-start gap-3 py-2 border-b border-gray-50 last:border-0">
                <div className="h-8 w-8 rounded-full bg-blue-100 flex-shrink-0 flex items-center justify-center text-blue-600 text-xs font-semibold">
                  {log.userId?.name?.charAt(0) || 'S'}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-gray-700">
                    {ACTION_LABELS[log.action] || log.action}
                  </p>
                  <p className="text-xs text-gray-400 truncate">{truncate(log.description, 60)}</p>
                  <p className="text-xs text-gray-400 mt-0.5">{formatDateTime(log.timestamp)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
