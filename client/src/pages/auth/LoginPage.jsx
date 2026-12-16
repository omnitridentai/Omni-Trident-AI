import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getErrorMessage } from '../../utils/helpers';
import toast from 'react-hot-toast';
import { EyeIcon, EyeSlashIcon } from '@heroicons/react/24/outline';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { AuthPage } from '../../components/common/HospitalBrand';
import logoImage from '../../../Img/logo.jpg';
import { homeForRole } from '../../utils/authRoutes';

const LoginPage = () => {
  const { adminLogin, vendorLogin } = useAuth();
  const navigate = useNavigate();
  const [role, setRole] = useState('vendor');
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.email || !form.password) {
      toast.error('Please enter email and password.');
      return;
    }
    setLoading(true);
    try {
      if (role === 'admin') {
        const user = await adminLogin(form.email, form.password);
        toast.success(`Welcome back, ${user.name}!`);
        navigate(homeForRole(user.role), { replace: true });
      } else {
        const user = await vendorLogin(form.email, form.password);
        toast.success(`Welcome, ${user.companyName || user.name}!`);
        navigate('/vendor/dashboard', { replace: true });
      }
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthPage>
      <main className="login-main hospital-container">
        <section className="login-intro">
          <span className="eyebrow">PARTNERING FOR BETTER HEALTHCARE</span>
          <h1>Trusted partners.<br />Stronger <span>healthcare.</span></h1>
          <p>Welcome to the HAMS procurement portal. A dedicated space for our vendors to connect, discover opportunities, and support quality patient care.</p>
          <div className="hospital-values"><span>Talent</span><span>Technology</span><span>Touch</span></div>
          <div className="heritage-card"><img src={logoImage} alt="HAMS Hospital, since 1997" /><div><strong>A legacy of care since 1997</strong><p>Hospital for Advanced Medicine &amp; Surgery<br />Dhumbarahi, Kathmandu, Nepal</p></div></div>
        </section>
        <section className="login-card" aria-labelledby="login-heading">
          <span className="eyebrow">WELCOME TO HAMS</span>
          <h2 id="login-heading">Sign in to your account</h2>
          <p className="login-card-description">Access your procurement workspace.</p>
          {/* Role Tabs */}
          <div className="role-switch">
            <button
              type="button" aria-pressed={role === 'vendor'}
              onClick={() => setRole('vendor')}
              className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${
                role === 'vendor' ? 'role-tab-active' : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Vendor Login
            </button>
            <button
              type="button" aria-pressed={role === 'admin'}
              onClick={() => setRole('admin')}
              className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${
                role === 'admin' ? 'role-tab-active' : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Admin / Finance
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="login-email" className="form-label">Email Address</label>
              <input
                id="login-email"
                type="email"
                required
                className="form-input"
                placeholder="your@email.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                autoComplete="email"
              />
            </div>
            <div>
              <label htmlFor="login-password" className="form-label">Password</label>
              <div className="relative">
                <input
                  id="login-password"
                  required
                  type={showPass ? 'text' : 'password'}
                  className="form-input pr-10"
                  placeholder="••••••••"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  aria-label={showPass ? 'Hide password' : 'Show password'}
                  aria-pressed={showPass}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  onClick={() => setShowPass((s) => !s)}
                >
                  {showPass ? <EyeSlashIcon className="h-4 w-4" /> : <EyeIcon className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full mt-2">
              {loading ? <LoadingSpinner size="sm" /> : role === 'admin' ? 'Sign In as Admin / Finance' : 'Sign In as Vendor'}
            </button>
          </form>

          {role === 'vendor' && (
            <p className="text-center text-sm text-gray-500 mt-5">
              Don't have an account?{' '}
              <Link to="/vendor/register" className="text-blue-700 font-medium hover:underline">
                Register your company
              </Link>
            </p>
          )}
          <div className="login-note">Secure access for HAMS vendors and administrators.</div>
        </section>
      </main>
    </AuthPage>
  );
};

export default LoginPage;
