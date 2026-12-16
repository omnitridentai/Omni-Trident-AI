import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { BellIcon } from "@heroicons/react/24/outline";
import { BellAlertIcon } from "@heroicons/react/24/solid";
import { notificationAPI } from "../../services/api";
import { formatRelative } from "../../utils/helpers";
import { Link } from "react-router-dom";

const NotificationDropdown = ({ role }) => {
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const ref = useRef(null);
  const navigate = useNavigate();

  const basePath = role === "FINANCE" ? "/finance" : role === "ADMIN" ? "/admin" : "/vendor";

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const res = await notificationAPI.getAll({ limit: 8 });
      setNotifications(res.data.data.notifications || []);
      setUnreadCount(res.data.data.unreadCount || 0);
    } catch {
      /* silent */
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 60000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handleClick = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    const escape = (event) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handleClick);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("mousedown", handleClick);
      document.removeEventListener("keydown", escape);
    };
  }, []);

  const handleNotificationClick = async (notification) => {
    // Mark as read
    if (!notification.isRead) {
      try {
        await notificationAPI.markRead(notification._id);
        setNotifications((prev) =>
          prev.map((n) =>
            n._id === notification._id ? { ...n, isRead: true } : n,
          ),
        );
        setUnreadCount((c) => Math.max(0, c - 1));
      } catch {
        /* silent */
      }
    }

    // Navigate to related entity
    if (notification.relatedEntity) {
      const { entityType, entityId } = notification.relatedEntity;

      if (entityType === "Tender" && entityId) {
        navigate(`${basePath}/tenders/${entityId}`);
        setOpen(false);
      } else if (entityType === "Bid" && entityId) {
        // For bids, navigate to the tender detail page
        navigate(`${basePath}/tenders`);
        setOpen(false);
      } else if (
        entityType === "VendorProfile" &&
        role === "ADMIN" &&
        entityId
      ) {
        navigate(`/admin/vendors/${entityId}`);
        setOpen(false);
      }
    }
  };

  const markAllRead = async () => {
    try {
      await notificationAPI.markAllRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch {
      /* silent */
    }
  };

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        aria-label={
          unreadCount ? `Notifications, ${unreadCount} unread` : "Notifications"
        }
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="icon-button notification-trigger"
      >
        {unreadCount > 0 ? (
          <BellAlertIcon className="h-5 w-5 text-blue-600" />
        ) : (
          <BellIcon className="h-5 w-5" />
        )}
        {unreadCount > 0 && <span className="notification-dot" />}
      </button>

      {open && (
        <div className="notification-popover absolute right-0 mt-3 bg-white border border-gray-200 z-50">
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
            <h3 className="text-sm font-semibold text-gray-900">
              Notifications
            </h3>
            {unreadCount > 0 && (
              <button
                onClick={markAllRead}
                className="text-xs text-blue-600 hover:underline"
              >
                Mark all read
              </button>
            )}
          </div>
          <div className="max-h-80 overflow-y-auto">
            {loading && (
              <div className="py-8 text-center text-sm text-gray-400">
                Loading...
              </div>
            )}
            {!loading && notifications.length === 0 && (
              <div className="py-8 text-center text-sm text-gray-400">
                No notifications
              </div>
            )}
            {notifications.map((n) => (
              <button
                type="button"
                key={n._id}
                onClick={() => handleNotificationClick(n)}
                className={`block w-full text-left px-4 py-3 hover:bg-gray-50 transition-colors cursor-pointer border-b border-gray-50 last:border-0 ${
                  !n.isRead ? "bg-blue-50/50" : ""
                }`}
              >
                <div className="flex gap-2">
                  {!n.isRead && (
                    <span className="mt-1 h-2 w-2 flex-shrink-0 rounded-full bg-blue-500" />
                  )}
                  <div>
                    <p
                      className={`text-sm ${!n.isRead ? "font-semibold" : "font-medium"} text-gray-900 leading-tight`}
                    >
                      {n.title}
                    </p>
                    <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">
                      {n.message}
                    </p>
                    <p className="text-xs text-gray-400 mt-1">
                      {formatRelative(n.createdAt)}
                    </p>
                  </div>
                </div>
              </button>
            ))}
          </div>
          <div className="px-4 py-2 border-t border-gray-100">
            <Link
              to={`${basePath}/notifications`}
              onClick={() => setOpen(false)}
              className="text-xs text-blue-600 hover:underline"
            >
              View all notifications
            </Link>
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationDropdown;
