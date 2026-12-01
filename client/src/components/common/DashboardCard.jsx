import { Link } from "react-router-dom";
export default function DashboardCard({
  title,
  value,
  subtitle,
  icon,
  color = "blue",
  loading = false,
  to,
}) {
  const Tag = to ? Link : "div";
  return (
    <Tag {...(to ? { to } : {})} className={`metric-card metric-${color}`}>
      <div className="metric-heading">
        <span>{title}</span>
        {icon && <span className="metric-icon">{icon}</span>}
      </div>
      {loading ? (
        <div className="h-9 w-20 animate-pulse bg-slate-100 rounded mt-3" />
      ) : (
        <strong className="metric-value">{value ?? "—"}</strong>
      )}
      {subtitle && <span className="metric-caption">{subtitle}</span>}
    </Tag>
  );
}
