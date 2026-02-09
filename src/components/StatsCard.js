'use client';

export default function StatsCard({ title, value, subtitle, icon, color = 'swim' }) {
  const accents = {
    swim: 'from-swim-400 to-cyan-400',
    amber: 'from-amber-400 to-orange-300',
    green: 'from-emerald-400 to-teal-400',
    purple: 'from-violet-400 to-purple-400',
    rose: 'from-rose-400 to-pink-400',
  };

  return (
    <div className="glass rounded-2xl overflow-hidden group hover:shadow-xl hover:shadow-slate-200/40 hover:-translate-y-0.5 transition-all duration-200">
      <div className="p-5">
        <div className="flex items-start justify-between mb-2">
          <span className="text-lg">{icon}</span>
        </div>
        <div className="text-2xl font-extrabold text-slate-800 tracking-tight">{value}</div>
        <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mt-1">{title}</div>
        {subtitle && <div className="text-xs text-slate-400 mt-0.5">{subtitle}</div>}
      </div>
      <div className={`h-0.5 bg-gradient-to-r ${accents[color] || accents.swim}`} />
    </div>
  );
}

export function EmptyState({ icon, title, description, action }) {
  return (
    <div className="glass rounded-2xl p-12 text-center">
      <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-slate-50 mb-4">
        <span className="text-3xl">{icon}</span>
      </div>
      <h3 className="text-lg font-bold text-slate-700 mb-1">{title}</h3>
      <p className="text-sm text-slate-400 max-w-sm mx-auto mb-5">{description}</p>
      {action}
    </div>
  );
}
