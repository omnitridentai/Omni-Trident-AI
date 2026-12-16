import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { vendorAPI } from '../../services/api';
import { PageLoader } from '../../components/common/LoadingSpinner';
import VendorPaymentReview from '../../components/common/VendorPaymentReview';
import PageHeader from '../../components/common/PageHeader';
import { getErrorMessage } from '../../utils/helpers';
import toast from 'react-hot-toast';

export default function PaymentDetail() {
  const { id } = useParams();
  const [vendor, setVendor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refresh, setRefresh] = useState(0);
  useEffect(() => {
    let active = true;
    setLoading(true); setVendor(null);
    vendorAPI.getPayment(id).then((res) => { if (active) setVendor(res.data.data); })
      .catch((err) => { if (active) toast.error(getErrorMessage(err)); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id, refresh]);
  if (loading) return <PageLoader />;
  return <div>
    <Link className="back-link" to="/finance/payments">← Payment reviews</Link>
    {vendor ? <>
      <PageHeader eyebrow="FINANCE REVIEW" title={vendor.companyName} description={`${vendor.email} · Registration ${vendor.approvalStatus.toLowerCase()}`} />
      <VendorPaymentReview key={id} vendor={vendor} finance onUpdated={setVendor} />
    </> : <div className="card"><p>Payment unavailable.</p><button className="btn-secondary mt-3" onClick={() => setRefresh((n) => n + 1)}>Try again</button></div>}
  </div>;
}
