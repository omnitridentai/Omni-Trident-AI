import { Link } from 'react-router-dom';
import headerImage from '../../../Img/side-logo-banner-transparent.png';
import logoImage from '../../../Img/logo.jpg';

export const HospitalBrand = ({ compact = false }) => (
  <Link to="/" className={`hospital-brand ${compact ? 'hospital-brand--compact' : ''}`} aria-label="HAMS Hospital tender portal home">
    <img src={compact ? logoImage : headerImage} alt="HAMS Hospital — Evidence Based Medicine" />
    {compact && <span><strong>HAMS Hospital</strong><small>Procurement Portal</small></span>}
  </Link>
);

export const HospitalHeader = () => (
  <>
    <div className="hospital-topbar">
      <div className="hospital-container"><span>Hospital for Advanced Medicine &amp; Surgery</span><a href="https://hamshospital.com/" target="_blank" rel="noreferrer">Visit hospital website <span aria-hidden="true">↗</span></a></div>
    </div>
    <header className="hospital-header hospital-container">
      <HospitalBrand />
      <div className="hospital-header-title"><strong>Procurement &amp; Tender Portal</strong><span>Connecting trusted partners to better care</span></div>
    </header>
    <nav className="hospital-nav" aria-label="Portal navigation">
      <div className="hospital-container"><span>HAMS PROCUREMENT</span><div><Link to="/login">Sign in</Link><Link to="/vendor/register">Register as a vendor <span aria-hidden="true">→</span></Link></div></div>
    </nav>
  </>
);

export const HospitalFooter = () => (
  <footer className="hospital-footer hospital-container"><span>© {new Date().getFullYear()} HAMS Hospital. All rights reserved.</span><span>Dhumbarahi, Kathmandu, Nepal</span></footer>
);

export const AuthPage = ({ children }) => (
  <div className="auth-page"><HospitalHeader />{children}<HospitalFooter /></div>
);

export const ProcurementBanner = ({ admin = false }) => (
  <section className="procurement-banner">
    <div><span className="eyebrow">HAMS HOSPITAL · PROCUREMENT</span><h2>{admin ? 'Better procurement. Better care.' : 'A partnership that supports better care.'}</h2><p>{admin ? 'Manage tenders, review bids, and connect with your vendor network.' : 'Explore procurement opportunities and manage your partnership with HAMS.'}</p></div>
    <img src={logoImage} alt="HAMS Hospital, since 1997" />
  </section>
);
