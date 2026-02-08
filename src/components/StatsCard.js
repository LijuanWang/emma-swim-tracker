'use client';

export default function StatsCard({ title, value, subtitle, icon, trend, color = 'swim' }) {
  const colorMap = {
    swim: 'from-swim-500 to-swim-600',
    amber: 'from-amber-400 to-amber-500',
    green: 'from-emerald-500 to-emerald-600',
    purple: 'from-purple-500 to-purple-600',
    rose: 'from-rose-400 to-rose-500',
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
      <div className="p-5">
        <div className="flex items-center justify-between mb-3">
          <span className="text-2xl">{icon}</span>
          {trend && (
            <span className={`text-xs font-medium px-2 py-1 rounded-full ${
              trend > 0 ? 'bg-green-100 text-green-700' : trend < 0 ? 'bg-red-100 text-red-700' : 'bg-slate-100 text-slate-600'
            }`}>
              {trend > 0 ? '↑' : trend < 0 ? '↓' : '→'} {Math.abs(trend)}%
            </span>
          )}
        </div>
        <div className="text-2xl font-bold text-slate-800">{value}</div>
        <div className="text-sm font-medium text-slate-500 mt-1">{title}</div>
        {subtitle && <div className="text-xs text-slate-400 mt-1">{subtitle}</div>}
      </div>
      <div className={`h-1 bg-gradient-to-r ${colorMap[color] || colorMap.swim}`} />
    </div>
  );
}
