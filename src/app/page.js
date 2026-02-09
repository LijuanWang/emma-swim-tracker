'use client';
import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import StatsCard, { EmptyState } from '@/components/StatsCard';
import { parseTime, getQualification } from '@/lib/timeUtils';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

export default function Dashboard() {
  const [meets, setMeets] = useState([]);
  const [standards, setStandards] = useState({});
  const [training, setTraining] = useState([]);
  const [swims, setSwims] = useState([]);
  const [weights, setWeights] = useState([]);
  const [loaded, setLoaded] = useState(false);

  const fetchAll = useCallback(async () => {
    const [m, s, t, sw, w] = await Promise.all([
      fetch('/api/meets').then(r => r.json()),
      fetch('/api/standards').then(r => r.json()),
      fetch('/api/training').then(r => r.json()),
      fetch('/api/my-swims').then(r => r.json()),
      fetch('/api/my-weight').then(r => r.json()),
    ]);
    setMeets(m); setStandards(s); setTraining(t); setSwims(sw); setWeights(w);
    setLoaded(true);
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  if (!loaded) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-white/80 shadow-lg mb-4">
            <span className="text-3xl animate-bounce">🏊</span>
          </div>
          <div className="text-sm text-slate-400 font-medium">Loading…</div>
        </div>
      </div>
    );
  }

  const hasData = meets.length > 0 || swims.length > 0 || training.length > 0;

  // Emma's personal bests
  const events = [...new Set(meets.map(m => m.event))];
  const pbs = events.map(event => {
    const best = meets.filter(m => m.event === event).reduce((min, m) =>
      parseTime(m.time) < parseTime(min.time) ? m : min
    );
    const qual = getQualification(best.time, standards[event]);
    return { event, time: best.time, qual };
  });

  // Training this week
  const now = new Date();
  const weekAgo = new Date(now); weekAgo.setDate(now.getDate() - 7);
  const emmaWeek = training.filter(t => new Date(t.date) >= weekAgo && new Date(t.date) <= now);
  const emmaWeekMinutes = emmaWeek.filter(t => t.attended).reduce((s, t) => s + (t.duration || 0), 0);
  const myWeek = swims.filter(s => new Date(s.date) >= weekAgo && new Date(s.date) <= now);
  const myWeekMinutes = myWeek.reduce((s, d) => s + d.duration, 0);

  // Weight trend
  const recentWeights = weights.slice(-8).map(w => ({
    label: new Date(w.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    weight: w.weight,
  }));
  const latestWeight = weights.length > 0 ? weights[weights.length - 1] : null;

  return (
    <div className="space-y-8">
      {/* Hero */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-swim-500 via-sky-500 to-violet-500 p-8 sm:p-10 text-white">
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(circle at 20% 50%, white 1px, transparent 1px)', backgroundSize: '24px 24px' }} />
        <div className="relative">
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight mb-1">Welcome back 👋</h1>
          <p className="text-white/70 text-sm sm:text-base">Your swim performance dashboard</p>
        </div>
      </div>

      {!hasData ? (
        /* Welcome empty state */
        <EmptyState
          icon="🎯"
          title="Get started!"
          description="Start tracking swim meets, training sessions, and personal fitness. Use the quick actions below to log your first entry."
          action={
            <div className="grid grid-cols-2 gap-3 max-w-md mx-auto">
              {quickActions.map(a => (
                <Link key={a.href} href={a.href} className={`flex items-center gap-2 p-3 rounded-xl border-2 text-sm font-semibold hover:shadow-md ${a.color}`}>
                  <span>{a.icon}</span> {a.label}
                </Link>
              ))}
            </div>
          }
        />
      ) : (
        <>
          {/* Emma's Section */}
          {(meets.length > 0 || training.length > 0) && (
            <section>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold text-slate-800">Emma&apos;s Performance</h2>
                <Link href="/emma/meets" className="text-xs font-semibold text-swim-600 hover:text-swim-700">View all →</Link>
              </div>
              <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 mb-5">
                <StatsCard title="Meet Results" value={meets.length} icon="🏁" color="swim" />
                <StatsCard title="Training This Week" value={`${emmaWeekMinutes} min`} subtitle={`${emmaWeek.filter(t => t.attended).length} sessions`} icon="📋" color="green" />
                <StatsCard title="Events Tracked" value={events.length} icon="🎯" color="purple" />
              </div>
              {pbs.length > 0 && (
                <div className="glass rounded-2xl p-5">
                  <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Personal Bests</h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
                    {pbs.map(pb => (
                      <div key={pb.event} className="bg-slate-50/80 rounded-xl p-3">
                        <div className="text-[11px] text-slate-400 font-medium">{pb.event}</div>
                        <div className="font-mono font-extrabold text-slate-800 text-sm">{pb.time}</div>
                        {pb.qual && (
                          <span className={`inline-block mt-1 text-[10px] px-1.5 py-0.5 rounded-full font-bold ${
                            pb.qual === 'Sectionals' ? 'bg-amber-100 text-amber-700' :
                            pb.qual === '4A' ? 'bg-blue-100 text-blue-700' : 'bg-emerald-100 text-emerald-700'
                          }`}>{pb.qual}</span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </section>
          )}

          {/* My Section */}
          {(swims.length > 0 || weights.length > 0) && (
            <section>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold text-slate-800">My Fitness</h2>
                <Link href="/my/swims" className="text-xs font-semibold text-swim-600 hover:text-swim-700">View all →</Link>
              </div>
              <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 mb-5">
                <StatsCard title="Weekly Swim" value={`${myWeekMinutes} min`} subtitle={`${myWeek.length} sessions`} icon="🏊‍♂️" color="swim" />
                <StatsCard title="Total Sessions" value={swims.length} icon="📊" color="green" />
                <StatsCard title="Current Weight" value={latestWeight ? `${latestWeight.weight} lbs` : '—'} icon="⚖️" color="rose" />
              </div>
              {recentWeights.length > 1 && (
                <div className="glass rounded-2xl p-5">
                  <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Weight Trend</h3>
                  <ResponsiveContainer width="100%" height={180}>
                    <LineChart data={recentWeights}>
                      <XAxis dataKey="label" tick={{ fontSize: 10 }} stroke="#cbd5e1" axisLine={false} tickLine={false} />
                      <YAxis domain={['dataMin - 1', 'dataMax + 1']} tick={{ fontSize: 10 }} stroke="#cbd5e1" axisLine={false} tickLine={false} />
                      <Tooltip formatter={v => [`${v} lbs`, 'Weight']} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }} />
                      <Line type="monotone" dataKey="weight" stroke="#f43f5e" strokeWidth={2.5} dot={{ r: 3, fill: '#f43f5e', strokeWidth: 0 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              )}
            </section>
          )}

          {/* Quick Actions */}
          <section>
            <h2 className="text-lg font-bold text-slate-800 mb-4">Quick Actions</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {quickActions.map(action => (
                <Link
                  key={action.href}
                  href={action.href}
                  className={`flex flex-col items-center gap-2 p-5 rounded-2xl border-2 font-semibold text-sm hover:shadow-lg hover:-translate-y-0.5 transition-all ${action.color}`}
                >
                  <span className="text-2xl">{action.icon}</span>
                  {action.label}
                </Link>
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}

const quickActions = [
  { href: '/emma/meets', label: 'Log Meet', icon: '🏁', color: 'bg-swim-50/80 text-swim-700 border-swim-200/60' },
  { href: '/emma/training', label: 'Log Training', icon: '📋', color: 'bg-emerald-50/80 text-emerald-700 border-emerald-200/60' },
  { href: '/my/swims', label: 'Log Swim', icon: '🏊‍♂️', color: 'bg-violet-50/80 text-violet-700 border-violet-200/60' },
  { href: '/my/weight', label: 'Log Weight', icon: '⚖️', color: 'bg-rose-50/80 text-rose-700 border-rose-200/60' },
];
