import { useEffect, useRef, useState } from "react";
import {
  Link,
  NavLink,
  Outlet,
  useLocation,
  useNavigate,
} from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import NotificationDropdown from "../components/common/NotificationDropdown";
import { HospitalBrand } from "../components/common/HospitalBrand";
import {
  Bars3Icon,
  XMarkIcon,
  Squares2X2Icon,
  DocumentTextIcon,
  UserGroupIcon,
  TrophyIcon,
  BellIcon,
  BuildingOffice2Icon,
  ClipboardDocumentListIcon,
  ArrowRightOnRectangleIcon,
  ChevronDownIcon,
  ChevronRightIcon,
  QuestionMarkCircleIcon,
} from "@heroicons/react/24/outline";
import toast from "react-hot-toast";

const adminItems = [
  { path: "dashboard", label: "Overview", icon: Squares2X2Icon },
  { path: "tenders", label: "Tenders", icon: DocumentTextIcon },
  { path: "vendors", label: "Vendor directory", icon: UserGroupIcon },
  { path: "awards", label: "Award history", icon: TrophyIcon },
  { path: "finance-user", label: "Finance user", icon: UserGroupIcon },
];
const vendorItems = [
  { path: "dashboard", label: "Overview", icon: Squares2X2Icon },
  { path: "tenders", label: "Browse tenders", icon: DocumentTextIcon },
  { path: "bids", label: "My bids", icon: ClipboardDocumentListIcon },
  { path: "profile", label: "Company profile", icon: BuildingOffice2Icon },
];

export default function PortalLayout({ role }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const admin = role === "ADMIN";
  const finance = role === "FINANCE";
  const staff = admin || finance;
  const roleLabel = finance ? "Finance" : admin ? "Administrator" : "Vendor account";
  const base = finance ? "/finance" : admin ? "/admin" : "/vendor";
  const items = finance ? [{ path: "payments", label: "Payment reviews", icon: ClipboardDocumentListIcon }] : admin ? adminItems : vendorItems;
  const current = pathname.includes("/notifications")
    ? "Notifications"
    : items.find((item) => pathname.startsWith(`${base}/${item.path}`))
        ?.label || "Workspace";
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const profileRef = useRef(null);
  const sidebarRef = useRef(null);
  const menuButtonRef = useRef(null);
  const name =
    user?.companyName || user?.name || roleLabel;
  const initials = name
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();

  useEffect(() => {
    setSidebarOpen(false);
    setProfileOpen(false);
  }, [pathname]);
  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1024px)");
    const closeDrawer = (event) => {
      if (event.matches) setSidebarOpen(false);
    };
    desktop.addEventListener("change", closeDrawer);
    return () => desktop.removeEventListener("change", closeDrawer);
  }, []);
  useEffect(() => {
    const outside = (event) => {
      if (profileRef.current && !profileRef.current.contains(event.target))
        setProfileOpen(false);
    };
    const escape = (event) => {
      if (event.key === "Escape") {
        setSidebarOpen(false);
        setProfileOpen(false);
      }
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, []);
  useEffect(() => {
    if (!sidebarOpen) return;
    const oldOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const elements = () =>
      [
        ...sidebarRef.current.querySelectorAll(
          "a[href],button:not([disabled])",
        ),
      ].filter((node) => node.getClientRects().length);
    elements()[0]?.focus();
    const trap = (event) => {
      if (event.key !== "Tab") return;
      const nodes = elements();
      const first = nodes[0];
      const last = nodes.at(-1);
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", trap);
    return () => {
      document.body.style.overflow = oldOverflow;
      document.removeEventListener("keydown", trap);
      menuButtonRef.current?.focus();
    };
  }, [sidebarOpen]);

  const signOut = async () => {
    setLoggingOut(true);
    try {
      await logout();
      toast.success("Signed out.");
      navigate("/login", { replace: true });
    } finally {
      setLoggingOut(false);
    }
  };
  return (
    <div className={`portal-shell ${staff ? "portal-admin" : "portal-vendor"}`}>
      <a className="skip-to-content" href="#workspace-content">
        Skip to content
      </a>
      {sidebarOpen && (
        <div
          className="sidebar-scrim"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}
      <aside
        ref={sidebarRef}
        className={`portal-sidebar ${sidebarOpen ? "is-open" : ""}`}
        aria-label={`${roleLabel} navigation`}
        {...(sidebarOpen ? { role: "dialog", "aria-modal": true } : {})}
      >
        <div className="workspace-brand">
          <HospitalBrand compact />
          <button
            type="button"
            className="icon-button sidebar-close"
            aria-label="Close navigation"
            onClick={() => setSidebarOpen(false)}
          >
            <XMarkIcon />
          </button>
        </div>
        <div className="workspace-switch">
          <span className="workspace-switch-icon">
            <BuildingOffice2Icon />
          </span>
          <div>
            <strong>
              {finance ? "Finance workspace" : admin ? "Procurement workspace" : "Vendor workspace"}
            </strong>
            <span>{finance ? "Payment verification" : admin ? "Administration" : "HAMS partner portal"}</span>
          </div>
        </div>
        <div className="nav-section-caption">Workspace</div>
        <nav className="workspace-nav" aria-label="Main navigation">
          {items.map(({ path, label, icon: Icon }) => (
            <NavLink
              key={path}
              to={`${base}/${path}`}
              end={path === "dashboard"}
              className={({ isActive }) =>
                `workspace-nav-link ${isActive ? "is-active" : ""}`
              }
            >
              <Icon />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="nav-section-caption">Updates</div>
        <nav className="workspace-nav" aria-label="Account navigation">
          <NavLink
            to={`${base}/notifications`}
            className={({ isActive }) =>
              `workspace-nav-link ${isActive ? "is-active" : ""}`
            }
          >
            <BellIcon />
            <span>Notifications</span>
          </NavLink>
        </nav>
        <div className="sidebar-bottom">
          <div className="workspace-help">
            <QuestionMarkCircleIcon />
            <strong>Need a hand?</strong>
            <p>
              Contact the HAMS procurement team for help with{" "}
              {staff ? "your workspace" : "tenders and registration"}.
            </p>
            <a href="mailto:hamsadmin@gmail.com">Contact procurement</a>
          </div>
          <div className="sidebar-footnote">
            <span className="hospital-mark">H</span>
            <span>
              HAMS Hospital Nepal
              <br />
              <small>Procurement & partnerships</small>
            </span>
          </div>
        </div>
      </aside>
      <div className="portal-body">
        <header className="workspace-topbar">
          <div className="topbar-location">
            <button
              ref={menuButtonRef}
              type="button"
              className="icon-button mobile-menu-button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation"
              aria-expanded={sidebarOpen}
            >
              <Bars3Icon />
            </button>
            <span className="topbar-workspace">
              {finance ? "Finance" : admin ? "Administration" : "Vendor portal"}
            </span>
            <ChevronRightIcon className="breadcrumb-chevron" />
            <span className="topbar-current">{current}</span>
          </div>
          <div className="topbar-actions">
            <span className="topbar-date">
              {new Intl.DateTimeFormat("en-GB", {
                day: "numeric",
                month: "short",
                year: "numeric",
                timeZone: "Asia/Kathmandu",
              }).format(new Date())}
            </span>
            <NotificationDropdown role={role} />
            <span className="topbar-divider" />
            <div className="workspace-account" ref={profileRef}>
              <button
                type="button"
                className="account-trigger"
                onClick={() => setProfileOpen((value) => !value)}
                aria-label="Account menu"
                aria-expanded={profileOpen}
                aria-controls="account-menu"
              >
                <span className="account-avatar">{initials}</span>
                <span className="account-label">
                  <strong>{name}</strong>
                  <small>{roleLabel}</small>
                </span>
                <ChevronDownIcon />
              </button>
              {profileOpen && (
                <div className="account-menu" id="account-menu">
                  <div className="account-menu-heading">
                    <strong>{name}</strong>
                    <span>{user?.email}</span>
                  </div>
                  {!staff && (
                    <Link to="/vendor/profile">
                      <BuildingOffice2Icon />
                      Company profile
                    </Link>
                  )}
                  <button type="button" disabled={loggingOut} onClick={signOut}>
                    <ArrowRightOnRectangleIcon />
                    {loggingOut ? "Signing out…" : "Sign out"}
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>
        <main
          id="workspace-content"
          className="workspace-content"
          tabIndex={-1}
        >
          <Outlet />
        </main>
        <footer className="workspace-footer">
          <span>© {new Date().getFullYear()} HAMS Hospital Nepal</span>
          <span>Procurement & Tender Management</span>
        </footer>
      </div>
    </div>
  );
}
