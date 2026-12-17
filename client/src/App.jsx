import { BrowserRouter, HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';

// Layouts
import AdminLayout from './layouts/AdminLayout';
import VendorLayout from './layouts/VendorLayout';

// Auth Pages
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import TenderManagement from './pages/admin/TenderManagement';
import CreateTender from './pages/admin/CreateTender';
import TenderDetail from './pages/admin/TenderDetail';
import VendorManagement from './pages/admin/VendorManagement';
import VendorDetail from './pages/admin/VendorDetail';
import AwardsPage from './pages/admin/AwardsPage';

// Vendor Pages
import VendorDashboard from './pages/vendor/VendorDashboard';
import VendorTenders from './pages/vendor/VendorTenders';
import VendorTenderDetail from './pages/vendor/VendorTenderDetail';
import VendorBids from './pages/vendor/VendorBids';
import VendorProfile from './pages/vendor/VendorProfile';

// Shared
import NotificationsPage from './pages/NotificationsPage';
import LoadingSpinner from './components/common/LoadingSpinner';
import { homeForRole } from './utils/authRoutes';
import PortalLayout from './layouts/PortalLayout';
import FinanceAccount from './pages/admin/FinanceAccount';
import Payments from './pages/finance/Payments';
import PaymentDetail from './pages/finance/PaymentDetail';

// ─── Protected Routes ─────────────────────────────────────────────────────────
const ProtectedRoute = ({ children, role }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" text="Loading..." />
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;
  if (role && user.role !== role) {
    return <Navigate to={homeForRole(user.role)} replace />;
  }

  return children;
};

const AppRoutes = () => {
  const { user } = useAuth();

  return (
    <Routes>
      {/* Public */}
      <Route path="/login" element={user ? <Navigate to={homeForRole(user.role)} replace /> : <LoginPage />} />
      <Route path="/vendor/register" element={user ? <Navigate to={homeForRole(user.role)} replace /> : <RegisterPage />} />

      {/* Admin Routes */}
      <Route
        path="/admin"
        element={<ProtectedRoute role="ADMIN"><AdminLayout /></ProtectedRoute>}
      >
        <Route index element={<Navigate to="/admin/dashboard" replace />} />
        <Route path="dashboard" element={<AdminDashboard />} />
        <Route path="tenders" element={<TenderManagement />} />
        <Route path="tenders/create" element={<CreateTender />} />
        <Route path="tenders/:id" element={<TenderDetail />} />
        <Route path="tenders/:id/edit" element={<CreateTender />} />
        <Route path="vendors" element={<VendorManagement />} />
        <Route path="vendors/:id" element={<VendorDetail />} />
        <Route path="awards" element={<AwardsPage />} />
        <Route path="notifications" element={<NotificationsPage />} />
        <Route path="finance-user" element={<FinanceAccount />} />
      </Route>

      <Route path="/finance" element={<ProtectedRoute role="FINANCE"><PortalLayout role="FINANCE" /></ProtectedRoute>}>
        <Route index element={<Navigate to="/finance/payments" replace />} />
        <Route path="payments" element={<Payments />} />
        <Route path="payments/:id" element={<PaymentDetail />} />
        <Route path="notifications" element={<NotificationsPage />} />
      </Route>

      {/* Vendor Routes */}
      <Route
        path="/vendor"
        element={<ProtectedRoute role="VENDOR"><VendorLayout /></ProtectedRoute>}
      >
        <Route index element={<Navigate to="/vendor/dashboard" replace />} />
        <Route path="dashboard" element={<VendorDashboard />} />
        <Route path="tenders" element={<VendorTenders />} />
        <Route path="tenders/:id" element={<VendorTenderDetail />} />
        <Route path="bids" element={<VendorBids />} />
        <Route path="profile" element={<VendorProfile />} />
        <Route path="notifications" element={<NotificationsPage />} />
      </Route>

      {/* Default redirect */}
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
};

// GitHub Pages serves static files; hash routes keep direct links and refreshes working.
const Router = import.meta.env.MODE === 'github-pages' ? HashRouter : BrowserRouter;

const App = () => (
  <Router>
    <AuthProvider>
      <AppRoutes />
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: { fontSize: '14px', maxWidth: '400px' },
          success: { iconTheme: { primary: '#059669', secondary: '#fff' } },
          error: { iconTheme: { primary: '#dc2626', secondary: '#fff' } },
        }}
      />
    </AuthProvider>
  </Router>
);

export default App;
