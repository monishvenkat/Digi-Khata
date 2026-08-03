export default function SummaryCard({
  title,
  value,
  icon: Icon,
  colorClass,
  trendValue,
  trendLabel
}) {
  return (
    <div className="bg-card rounded-2xl border border-border p-6 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex justify-between items-start mb-4">
        <p className="text-body text-sm font-medium">{title}</p>
        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${colorClass}`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>
      
      <div>
        <h3 className="text-3xl font-bold text-heading">{value}</h3>
        {trendValue && (
          <div className="flex items-center gap-2 mt-2">
            <span className={`text-sm font-medium ${trendValue.startsWith('+') || trendValue.startsWith('↑') ? 'text-green-600' : 'text-red-600'}`}>
              {trendValue}
            </span>
            {trendLabel && <span className="text-body text-xs">{trendLabel}</span>}
          </div>
        )}
      </div>
    </div>
  );
}