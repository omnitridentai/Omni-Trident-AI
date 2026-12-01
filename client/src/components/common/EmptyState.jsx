import {
  InboxIcon,
  DocumentTextIcon,
  BellIcon,
  TrophyIcon,
  UserGroupIcon,
} from "@heroicons/react/24/outline";
export default function EmptyState({ icon, title, description, action }) {
  const Icon = /notif/i.test(title)
    ? BellIcon
    : /award/i.test(title)
      ? TrophyIcon
      : /vendor/i.test(title)
        ? UserGroupIcon
        : /tender|bid/i.test(title)
          ? DocumentTextIcon
          : InboxIcon;
  return (
    <div className="workspace-empty">
      <span className="empty-icon">
        {typeof icon === "object" ? icon : <Icon />}
      </span>
      <h3>{title}</h3>
      {description && <p>{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
