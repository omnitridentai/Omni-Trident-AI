const EmptyState = ({ icon, title, description, action }) => (
  <div className="flex flex-col items-center justify-center py-16 text-center">
    {icon && <div className="text-gray-300 mb-4 text-6xl">{icon}</div>}
    <h3 className="text-lg font-semibold text-gray-600 mb-1">{title}</h3>
    {description && <p className="text-sm text-gray-400 mb-4 max-w-sm">{description}</p>}
    {action && action}
  </div>
);

export default EmptyState;
