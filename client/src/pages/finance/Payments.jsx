import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { vendorAPI } from '../../services/api';
import PageHeader from '../../components/common/PageHeader';
import Pagination from '../../components/common/Pagination';
import { PageLoader } from '../../components/common/LoadingSpinner';
import { formatDate, getErrorMessage } from '../../utils/helpers';
import { isFinanceVerified, paymentReviewLabel } from '../../utils/paymentReview';
import toast from 'react-hot-toast';

export default function Payments() {
  const [filters, setFilters] = useState({ status: 'PENDING', search: '', page: 1 });
  const [vendors, setVendors] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [refresh, setRefresh] = useState(0);
  useEffect(() => {
    let active = true;
    setLoading(true); setFailed(false);
    vendorAPI.getPayments(filters).then((res) => {
      if (!active) return;
      setVendors(res.data.data); setPagination(res.data.pagination);
    }).catch((err) => { if (active) { setFailed(true); toast.error(getErrorMessage(err)); } })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [filters, refresh]);
  return <div>
    <PageHeader eyebrow="FINANCE" title="Payment reviews" description="Verify registration payments against hospital records and leave remarks for the main admin.">
      <button className="btn-secondary" onClick={() => setRefresh((n) => n + 1)} disabled={loading}>Refresh</button>
    </PageHeader>
    <div className="card mb-4 flex flex-wrap gap-3">
      <input aria-label="Search company" placeholder="Search company…" className="form-input flex-1 min-w-[180px]" value={filters.search} onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value, page: 1 }))} />
      <select aria-label="Payment review status" className="form-input sm:w-64" value={filters.status} onChange={(e) => setFilters((f) => ({ ...f, status: e.target.value, page: 1 }))}><option value="PENDING">Awaiting verification</option><option value="VERIFIED">Verified by finance</option><option value="">All payments</option></select>
    </div>
    {loading ? <PageLoader /> : failed ? <div className="card"><p>Could not load payments.</p><button className="btn-secondary mt-3" onClick={() => setRefresh((n) => n + 1)}>Try again</button></div> : <div className="card overflow-x-auto">
      {vendors.length ? <table className="w-full text-sm min-w-[640px]">
        <thead><tr className="bg-blue-50 text-left">{['Company', 'Payment', 'Finance status', 'Registered', 'Action'].map((h) => <th key={h} className="p-3" scope="col">{h}</th>)}</tr></thead>
        <tbody>{vendors.map((v) => <tr key={v._id} className="border-b border-gray-100">
          <td className="p-3"><strong>{v.companyName}</strong><p className="text-xs text-gray-500 mt-1">{v.email}</p></td>
          <td className="p-3">NPR {v.payment?.amount?.toLocaleString()}<p className="text-xs text-gray-500">{v.payment?.method}</p></td>
          <td className="p-3"><span className={isFinanceVerified(v.payment) ? 'text-emerald-700' : 'text-amber-700'}>{paymentReviewLabel(v.payment)}</span><p className="text-xs text-gray-500 mt-1">Registration: {v.approvalStatus}</p></td>
          <td className="p-3">{formatDate(v.createdAt)}</td>
          <td className="p-3"><Link className="text-blue-700 underline" to={`/finance/payments/${v._id}`}>Review payment</Link></td>
        </tr>)}</tbody>
      </table> : <p className="text-gray-500 p-4">No payments match this view.</p>}
      <Pagination pagination={pagination} onPageChange={(page) => setFilters((f) => ({ ...f, page }))} />
    </div>}
  </div>;
}
