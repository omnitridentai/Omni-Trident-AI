import { useEffect, useRef, useState } from 'react';
import { authAPI } from '../../services/api';
import { getErrorMessage } from '../../utils/helpers';

export default function EmailVerification({ email, verified, onVerified }) {
  const [code, setCode] = useState('');
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const [cooldown, setCooldown] = useState(0);
  const active = useRef(true);
  useEffect(() => { active.current = true; return () => { active.current = false; }; }, []);
  useEffect(() => {
    if (!cooldown) return;
    const timer = setTimeout(() => setCooldown((v) => Math.max(0, v - 1)), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);
  const send = async () => {
    setError(''); setBusy('send');
    try {
      const res = await authAPI.sendOtp(email);
      if (!active.current) return;
      setSent(true); setCode(''); setCooldown(res.data.data.resendAfter);
    } catch (err) { if (active.current) setError(getErrorMessage(err)); }
    finally { if (active.current) setBusy(''); }
  };
  const verify = async () => {
    setError(''); setBusy('verify');
    try {
      const res = await authAPI.verifyOtp(email, code);
      if (active.current) onVerified(res.data.data.verificationToken, Date.now() + res.data.data.expiresIn * 1000);
    } catch (err) { if (active.current) setError(getErrorMessage(err)); }
    finally { if (active.current) setBusy(''); }
  };
  return <section className={`rounded-xl border p-4 ${verified ? 'bg-emerald-50 border-emerald-200' : 'bg-blue-50 border-blue-100'}`} aria-label="Email verification">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div><h3 className="text-sm font-semibold text-gray-900">{verified ? 'Email verified ✓' : 'Verify your email'}</h3><p className="text-xs text-gray-600 mt-1">{verified ? email : 'We will send a six-digit code to your email before you continue.'}</p></div>
      {!verified && <button type="button" className="btn-secondary text-sm" disabled={Boolean(busy) || cooldown > 0 || !/^\S+@\S+\.\S+$/.test(email)} onClick={send}>{busy === 'send' ? 'Sending…' : cooldown ? `Resend in ${cooldown}s` : sent ? 'Resend OTP' : 'Send OTP'}</button>}
    </div>
    {sent && !verified && <div className="mt-4">
      <label htmlFor="email-otp" className="form-label">Email verification code</label>
      <div className="flex gap-2"><input id="email-otp" className="form-input min-w-0 tracking-[0.3em]" type="text" inputMode="numeric" autoComplete="one-time-code" maxLength={6} placeholder="000000" value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))} /><button type="button" className="btn-primary shrink-0" disabled={Boolean(busy) || code.length !== 6} onClick={verify}>{busy === 'verify' ? 'Verifying…' : 'Verify'}</button></div>
      <p className="text-xs text-gray-500 mt-2">Code expires in 10 minutes. Check your spam folder too.</p>
    </div>}
    {error && <p role="alert" className="form-error mt-2">{error}</p>}
  </section>;
}
