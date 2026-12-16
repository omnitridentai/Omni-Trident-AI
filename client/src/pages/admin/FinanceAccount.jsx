import { useEffect, useState } from 'react';
import { PlusIcon, PencilSquareIcon, UserGroupIcon } from '@heroicons/react/24/outline';
import { authAPI } from '../../services/api';
import PageHeader from '../../components/common/PageHeader';
import Modal from '../../components/common/Modal';
import { PageLoader } from '../../components/common/LoadingSpinner';
import { formatDate, formatDateTime, getErrorMessage } from '../../utils/helpers';
import toast from 'react-hot-toast';

const accountForm = (account) => ({
  name: account?.name || '', email: account?.email || '', password: '', status: account?.status || 'ACTIVE',
});

export default function FinanceAccount() {
  const [form, setForm] = useState(accountForm(null));
  const [account, setAccount] = useState(null);
  const [editorOpen, setEditorOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  const load = async () => {
    setLoading(true); setFailed(false);
    try {
      const res = await authAPI.getFinanceAccount();
      setAccount(res.data.data.account);
    } catch (err) { setFailed(true); toast.error(getErrorMessage(err)); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);
  const openEditor = () => { setForm(accountForm(account)); setEditorOpen(true); };
  const closeEditor = () => { if (!busy) { setEditorOpen(false); setForm(accountForm(account)); } };
  const change = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  const save = async (e) => {
    e.preventDefault(); setBusy(true);
    try {
      const res = await authAPI.saveFinanceAccount(form);
      setAccount(res.data.data.account);
      setForm(accountForm(res.data.data.account));
      setEditorOpen(false);
      toast.success(account ? 'Finance user updated.' : 'Finance user created.');
    } catch (err) { toast.error(getErrorMessage(err)); }
    finally { setBusy(false); }
  };
  if (loading) return <PageLoader />;
  return <div>
    <PageHeader eyebrow="ADMINISTRATION" title="Finance user" description="View and manage the finance user responsible for payment review.">
      {!account && <button type="button" className="btn-primary" onClick={openEditor} disabled={failed}><PlusIcon className="h-4 w-4" />Create Finance User</button>}
    </PageHeader>
    {failed ? <div className="card"><p>Could not load the finance user.</p><button className="btn-secondary mt-4" onClick={load}>Try again</button></div> : <>
      <div className="card">
        <div className="mb-5"><h2 className="font-semibold text-gray-900">Finance user details</h2><p className="text-sm text-gray-500 mt-1">Payment verification and optional remarks are managed by finance. Company review and final approval stay with the main admin.</p></div>
        {account ? <>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-sm text-left">
              <thead><tr className="bg-blue-50 text-gray-600">{['Name', 'Login email', 'Role', 'Status', 'Last login', 'Action'].map((label) => <th key={label} scope="col" className="p-3 font-medium">{label}</th>)}</tr></thead>
              <tbody><tr className="border-b border-gray-100">
                <td className="p-3 font-semibold text-gray-900">{account.name}</td>
                <td className="p-3 text-gray-600 break-all">{account.email}</td>
                <td className="p-3 text-gray-600">Finance</td>
                <td className="p-3"><span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${account.status === 'ACTIVE' ? 'bg-emerald-50 text-emerald-700' : 'bg-gray-100 text-gray-600'}`}>{account.status === 'ACTIVE' ? 'Active' : 'Inactive'}</span></td>
                <td className="p-3 text-gray-600">{account.lastLogin ? formatDateTime(account.lastLogin) : 'Not signed in yet'}</td>
                <td className="p-3"><button type="button" className="btn-secondary text-sm whitespace-nowrap" onClick={openEditor}><PencilSquareIcon className="h-4 w-4" />Edit user</button></td>
              </tr></tbody>
            </table>
          </div>
          <p className="text-xs text-gray-500 mt-4">Created {formatDate(account.createdAt)} · One finance user account</p>
        </> : <div className="flex flex-col items-center text-center rounded-xl border border-dashed border-gray-200 bg-gray-50 px-5 py-12">
          <UserGroupIcon className="h-10 w-10 text-blue-600 mb-3" />
          <h3 className="font-semibold text-gray-900">No finance user yet</h3>
          <p className="text-sm text-gray-500 mt-2 max-w-md">Click Create Finance User to set up a separate login for reviewing registration payments.</p>
        </div>}
      </div>
      <p className="text-sm text-blue-800 bg-blue-50 p-4 rounded-lg mt-4">Finance signs in using the Admin / Finance tab on the login page.</p>
    </>}
    <Modal isOpen={editorOpen} onClose={closeEditor} hideClose={busy} title={account ? 'Edit Finance User' : 'Create Finance User'} size="lg">
      <form onSubmit={save} className="p-6 space-y-5">
        <div><label htmlFor="finance-name" className="form-label">Full name</label><input id="finance-name" name="name" className="form-input" required maxLength={100} value={form.name} onChange={change} disabled={busy} autoComplete="name" /></div>
        <div><label htmlFor="finance-email" className="form-label">Login email</label><input id="finance-email" name="email" type="email" className="form-input" required maxLength={254} value={form.email} onChange={change} disabled={busy} autoComplete="off" /></div>
        <div><label htmlFor="finance-password" className="form-label">{account ? 'New password (optional)' : 'Password'}</label><input id="finance-password" name="password" type="password" className="form-input" required={!account} minLength={8} maxLength={128} value={form.password} onChange={change} disabled={busy} autoComplete="new-password" /><p className="text-xs text-gray-500 mt-1">8-128 characters.{account ? ' Leave blank to keep the current password.' : ' Share the login details privately with your finance user.'}</p></div>
        <div><label htmlFor="finance-status" className="form-label">Account status</label><select id="finance-status" name="status" className="form-input" value={form.status} onChange={change} disabled={busy}><option value="ACTIVE">Active</option><option value="INACTIVE">Inactive</option></select></div>
        <div className="flex flex-wrap gap-3 justify-end border-t border-gray-100 pt-4">
          <button type="button" className="btn-secondary" onClick={closeEditor} disabled={busy}>Cancel</button>
          <button className="btn-primary" disabled={busy}>{busy ? 'Saving…' : account ? 'Save changes' : 'Create Finance User'}</button>
        </div>
      </form>
    </Modal>
  </div>;
}
