'use client';
import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import StatsCard from '@/components/StatsCard';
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
          <div className="text-4xl mb-4 animate-bounce">🏊</div>
          <div className="text-slate-500">Loading dashboard...</div>
        </div>
      </div>
    );
  }

  // Emma's latest meet
  const latestMeet = [...meets].sort((a, b) => b.date.localeCompare(a.date))[0];
  const latestQual = latestMeet ? getQualification(latestMeet.time, standards[latestMeet.event]) : null;

  // Emma's personal bests
  const events = [...new Set(meets.map(m => m.event))];
  const pbs = events.map(event => {
    const best = meets.filter(m => m.event === event).reduce((min, m) =>
      parseTime(m.time) < parseTime(min.time) ? m : min
    );
    const qual = getQualification(best.time, standards[event]);
    return { event, time: best.time, qual };
  });

  // Qualification counts
  const qualCounts = { '3A': 0, '4A': 0, 'Sectionals': 0 };
  pbs.forEach(pb => {
    if (pb.qual === 'Sectionals') { qualCounts.Sectionals++; qualCounts['4A']++; qualCounts['3A']++; }
    else if (pb.qual === '4A') { qualCounts['4A']++; qualCounts['3A']++; }
    else if (pb.qual === '3A') { qualCounts['3A']++; }
  });

  // Training this week
  const now = new Date();
  const weekAgo = new Date(now); weekAgo.setDate(now.getDate() - 7);
  const emmaWeek = training.filter(t => {
    const d = new Date(t.date);
    return d >= weekAgo && d <= now;
  });
  const emmaWeekSessions = emmaWeek.filter(t => t.attended).length;
  const emmaWeekMinutes = emmaWeek.filter(t => t.attended).reduce((s, t) => s + (t.duration || 0), 0);

  // My swim this week
  const myWeek = swims.filter(s => {
    const d = new Date(s.date);
    return d >= weekAgo && d <= now;
  });
  const myWeekMinutes = myWeek.reduce((s, d) => s + d.duration, 0);

  // Weight trend (last 8 entries)
  const recentWeights = weights.slice(-8).map(w => ({
    label: new Date(w.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    weight: w.weight,
  }));
  const latestWeight = weights.length > 0 ? weights[weights.length - 1] : null;

  return (
    <div className="space-y-8">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-swim-600 to-sky-500 rounded-2xl p-8 text-white">
        <h1 className="text-3xl font-bold mb-2">🏊 Swim Tracker Dashboard</h1>
        <p className="text-swim-100 text-lg">Track performance, celebrate progress, achieve goals</p>
        <div className="mt-4 flex flex-wrap gap-3">
          <span className="bg-white/20 backdrop-blur px-3 py-1 rounded-full text-sm">
            {meets.length} meet results
          </span>
          <span className="bg-white/20 backdrop-blur px-3 py-1 rounded-full text-sm">
            {swims.length} swim sessions
          </span>
          <span className="bg-white/20 backdrop-blur px-3 py-1 rounded-full text-sm">
            {training.filter(t => t.attended).length} training sessions
          </span>
        </div>
      </div>

      {/* Emma's Section */}
      <div>
        <h2 className="text-xl font-bold text-slate-800 mb-4 flex items-center gap-2">
          🏊 Emma&apos;s Performance
          <Link href="/emma/meets" className="text-sm font-normal text-swim-600 hover:underline ml-auto">View all →</Link>
        </h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <StatsCard
            title="Latest Meet"
            value={latestMeet ? latestMeet.time : '—'}
            subtitle={latestMeet ? `${latestMeet.event} · ${latestMeet.competition}` : ''}
            icon="🏁"
            color="swim"
          />
          <StatsCard
            title="Qualifications"
            value={`${qualCounts.Sectionals} Sect · ${qualCounts['4A']} 4A`}
            subtitle={`${qualCounts['3A']} events at 3A+`}
            icon="🏅"
            color="amber"
          />
          <StatsCard
            title="This Week"
            value={`${emmaWeekSessions} sessions`}
            subtitle={`${emmaWeekMinutes} minutes trained`}
            icon="📋"
            color="green"
          />
          <StatsCard
            title="Events Tracked"
            value={events.length}
            subtitle={`${meets.length} total results`}
            icon="🎯"
            color="purple"
          />
        </div>

        {/* Personal Bests Quick View */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5">
          <h3 className="text-sm font-semibold text-slate-500 uppercase mb-3">Personal Bests</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {pbs.map(pb => (
              <div key={pb.event} className="bg-slate-50 rounded-lg p-3">
                <div className="text-xs text-slate-500">{pb.event}</div>
                <div className="font-mono font-bold text-slate-800">{pb.time}</div>
                {pb.qual && (
                  <span className={`text-xs px-1.5 py-0.5 rounded-full font-semibold ${
                    pb.qual === 'Sectionals' ? 'bg-amber-100 text-amber-700' :
                    pb.qual === '4A' ? 'bg-blue-100 text-blue-700' :
                    'bg-green-100 text-green-700'
                  }`}>
                    {pb.qual}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* My Section */}
      <div>
        <h2 className="text-xl font-bold text-slate-800 mb-4 flex items-center gap-2">
          🏊‍♂️ My Fitness
          <Link href="/my/swims" className="text-sm font-normal text-swim-600 hover:underline ml-auto">View all →</Link>
        </h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <StatsCard
            title="Weekly Swim"
            value={`${myWeekMinutes} min`}
            subtitle={`${myWeek.length} sessions`}
            icon="🏊‍♂️"
            color="swim"
          />
          <StatsCard
            title="Total Sessions"
            value={swims.length}
            subtitle={`${swims.reduce((s, d) => s + d.duration, 0).toLocaleString()} total min`}
            icon="📊"
            color="green"
          />
          <StatsCard
            title="Current Weight"
            value={latestWeight ? `${latestWeight.weight} lbs` : '—'}
            subtitle={latestWeight ? new Date(latestWeight.date).toLocaleDateString() : ''}
            icon="⚖️"
            color="rose"
          />
          <StatsCard
            title="Weight Entries"
            value={weights.length}
            icon="📈"
            color="purple"
          />
        </div>

        {/* Mini Weight Chart */}
        {recentWeights.length > 1 && (
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5">
            <h3 className="text-sm font-semibold text-slate-500 uppercase mb-3">Weight Trend (Recent)</h3>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={recentWeights}>
                <XAxis dataKey="label" tick={{ fontSize: 11 }} stroke="#94a3b8" />
                <YAxis domain={['dataMin - 1', 'dataMax + 1']} tick={{ fontSize: 11 }} stroke="#94a3b8" />
                <Tooltip formatter={v => [`${v} lbs`, 'Weight']} />
                <Line type="monotone" dataKey="weight" stroke="#f43f5e" strokeWidth={2} dot={{ r: 4, fill: '#f43f5e' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { href: '/emma/meets', label: 'Log Meet Result', icon: '🏁', color: 'bg-swim-50 text-swim-700 border-swim-200' },
          { href: '/emma/training', label: 'Log Training', icon: '📋', color: 'bg-green-50 text-green-700 border-green-200' },
          { href: '/my/swims', label: 'Log My Swim', icon: '🏊‍♂️', color: 'bg-purple-50 text-purple-700 border-purple-200' },
          { href: '/my/weight', label: 'Log Weight', icon: '⚖️', color: 'bg-rose-50 text-rose-700 border-rose-200' },
        ].map(action => (
          <Link
            key={action.href}
            href={action.href}
            className={`flex flex-col items-center gap-2 p-5 rounded-xl border-2 font-medium hover:shadow-md transition-shadow ${action.color}`}
          >
            <span className="text-2xl">{action.icon}</span>
            <span className="text-sm">{action.label}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
