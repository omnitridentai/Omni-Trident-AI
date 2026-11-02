const DashboardCard = ({ title, value, subtitle, icon, color = 'blue', loading = false }) => {
  const colors = {
    blue: 'bg-blue-50 text-blue-700',
    green: 'bg-emerald-50 text-emerald-700',
    yellow: 'bg-yellow-50 text-yellow-700',
    red: 'bg-red-50 text-red-700',
    purple: 'bg-purple-50 text-purple-700',
    gray: 'bg-gray-100 text-gray-600',
  };

  return (
    <div className="card flex items-start gap-4">
      {icon && (
        <div className={`p-3 rounded-lg ${colors[color]} text-xl`}>
          {icon}
        </div>
      )}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-gray-500 truncate">{title}</p>
        {loading ? (
          <div className="h-8 bg-gray-200 rounded animate-pulse w-16 mt-1" />
        ) : (
          <p className="text-2xl font-bold text-gray-900 mt-1">{value ?? '—'}</p>
        )}
        {subtitle && <p className="text-xs text-gray-400 mt-1">{subtitle}</p>}
      </div>
    </div>
  );
};

export default DashboardCard;
