import { useEffect, useState } from 'react';
import { authAPI } from '../../services/api';
import PageHeader from '../../components/common/PageHeader';
import { PageLoader } from '../../components/common/LoadingSpinner';
import { getErrorMessage } from '../../utils/helpers';
import toast from 'react-hot-toast';

export default function FinanceAccount() {
  const [form, setForm] = useState({ name: '', email: '', password: '', status: 'ACTIVE' });
  const [account, setAccount] = useState(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  const load = async () => {
    setLoading(true); setFailed(false);
    try {
      const res = await authAPI.getFinanceAccount();
      const saved = res.data.data.account;
      setAccount(saved);
      setForm({ name: saved?.name || '', email: saved?.email || '', password: '', status: saved?.status || 'ACTIVE' });
    } catch (err) { setFailed(true); toast.error(getErrorMessage(err)); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);
  const change = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  const save = async (e) => {
    e.preventDefault(); setBusy(true);
    try {
      const res = await authAPI.saveFinanceAccount(form);
      setAccount(res.data.data.account);
      setForm((f) => ({ ...f, password: '' }));
      toast.success('Finance account saved.');
    } catch (err) { toast.error(getErrorMessage(err)); }
    finally { setBusy(false); }
  };
  if (loading) return <PageLoader />;
  return <div>
    <PageHeader eyebrow="ADMINISTRATION" title="Finance user" description="Manage the separate login for payment review." />
    {failed ? <div className="card"><p>Could not load the finance account.</p><button className="btn-secondary mt-4" onClick={load}>Try again</button></div> :
      <form onSubmit={save} className="card max-w-2xl space-y-5">
        <div><h2 className="font-semibold">{account ? 'Finance account' : 'Create finance account'}</h2><p className="text-sm text-gray-500 mt-2">Finance can review payment proof, verify payments against hospital records and add remarks. Company review and final approval stay with the main admin.</p></div>
        <div><label htmlFor="finance-name" className="form-label">Full name</label><input id="finance-name" name="name" className="form-input" required maxLength={100} value={form.name} onChange={change} disabled={busy} autoComplete="name" /></div>
        <div><label htmlFor="finance-email" className="form-label">Login email</label><input id="finance-email" name="email" type="email" className="form-input" required maxLength={254} value={form.email} onChange={change} disabled={busy} autoComplete="off" /></div>
        <div><label htmlFor="finance-password" className="form-label">{account ? 'New password (optional)' : 'Password'}</label><input id="finance-password" name="password" type="password" className="form-input" required={!account} minLength={8} maxLength={128} value={form.password} onChange={change} disabled={busy} autoComplete="new-password" /><p className="text-xs text-gray-500 mt-1">8-128 characters.{account ? ' Leave blank to keep the current password.' : ' Share the login details privately with your finance user.'}</p></div>
        <div><label htmlFor="finance-status" className="form-label">Account status</label><select id="finance-status" name="status" className="form-input" value={form.status} onChange={change} disabled={busy}><option value="ACTIVE">Active</option><option value="INACTIVE">Inactive</option></select></div>
        <p className="text-sm text-blue-800 bg-blue-50 p-3 rounded-lg">Finance signs in using the Admin / Finance tab on the login page.</p>
        <button className="btn-primary" disabled={busy}>{busy ? 'Saving…' : account ? 'Save finance account' : 'Create finance account'}</button>
      </form>}
  </div>;
}
