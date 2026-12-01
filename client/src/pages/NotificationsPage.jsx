import { useState, useEffect } from "react";
import { notificationAPI } from "../services/api";
import { PageLoader } from "../components/common/LoadingSpinner";
import EmptyState from "../components/common/EmptyState";
import Pagination from "../components/common/Pagination";
import { formatRelative, formatDateTime } from "../utils/helpers";
import { BellIcon } from "@heroicons/react/24/outline";
import PageHeader from "../components/common/PageHeader";

const NotificationsPage = () => {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const res = await notificationAPI.getAll({ page, limit: 20 });
      setNotifications(res.data.data.notifications || []);
      setUnreadCount(res.data.data.unreadCount || 0);
      setPagination(res.data.pagination);
    } catch {
      /* silent */
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [page]);

  const markRead = async (id) => {
    await notificationAPI.markRead(id);
    setNotifications((prev) =>
      prev.map((n) => (n._id === id ? { ...n, isRead: true } : n)),
    );
    setUnreadCount((c) => Math.max(0, c - 1));
  };

  const markAllRead = async () => {
    await notificationAPI.markAllRead();
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    setUnreadCount(0);
  };

  return (
    <div className="notifications-page">
      <PageHeader
        eyebrow="WORKSPACE UPDATES"
        title="Notifications"
        description={
          unreadCount > 0
            ? `You have ${unreadCount} unread ${unreadCount === 1 ? "update" : "updates"}.`
            : "Your tender, account and procurement updates in one place."
        }
      >
        {unreadCount > 0 && (
          <button className="btn-secondary text-sm" onClick={markAllRead}>
            Mark all as read
          </button>
        )}
      </PageHeader>

      <div className="card overflow-hidden p-0">
        {loading ? (
          <PageLoader />
        ) : notifications.length === 0 ? (
          <EmptyState
            icon="🔔"
            title="No notifications"
            description="You're all caught up!"
          />
        ) : (
          <>
            <div className="divide-y divide-gray-100">
              {notifications.map((n) => (
                <div
                  key={n._id}
                  role="button"
                  tabIndex={0}
                  aria-label={`${n.isRead ? "" : "Unread: "}${n.title}`}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      if (!n.isRead) markRead(n._id);
                    }
                  }}
                  onClick={() => !n.isRead && markRead(n._id)}
                  className={`flex gap-4 px-5 py-4 cursor-pointer transition-colors hover:bg-gray-50 ${!n.isRead ? "bg-blue-50/30" : ""}`}
                >
                  <div className="mt-1 flex-shrink-0">
                    {!n.isRead ? (
                      <span className="h-2 w-2 rounded-full bg-blue-500 block mt-1" />
                    ) : (
                      <span className="h-2 w-2 rounded-full bg-gray-200 block mt-1" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p
                      className={`text-sm ${!n.isRead ? "font-semibold" : "font-medium"} text-gray-900`}
                    >
                      {n.title}
                    </p>
                    <p className="text-sm text-gray-500 mt-0.5">{n.message}</p>
                    <p className="text-xs text-gray-400 mt-1">
                      {formatRelative(n.createdAt)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
            <Pagination pagination={pagination} onPageChange={setPage} />
          </>
        )}
      </div>
    </div>
  );
};

export default NotificationsPage;
