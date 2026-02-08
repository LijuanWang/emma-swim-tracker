'use client';
import { useState, useEffect, useCallback } from 'react';
import SwimCalendar from '@/components/SwimCalendar';
import { WeeklyVolumeChart } from '@/components/TrainingChart';
import StatsCard from '@/components/StatsCard';

export default function MySwims() {
  const [swims, setSwims] = useState([]);
  const [year, setYear] = useState(new Date().getFullYear());
  const [month, setMonth] = useState(new Date().getMonth());
  const [showForm, setShowForm] = useState(false);
  const [formDate, setFormDate] = useState('');
  const [form, setForm] = useState({ duration: 60, distance: '', notes: '' });

  const fetchData = useCallback(async () => {
    const res = await fetch('/api/my-swims');
    setSwims(await res.json());
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleAdd = async (e) => {
    e.preventDefault();
    await fetch('/api/my-swims', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        date: formDate,
        duration: parseInt(form.duration) || 0,
        distance: parseInt(form.distance) || 0,
        notes: form.notes,
      }),
    });
    setShowForm(false);
    setForm({ duration: 60, distance: '', notes: '' });
    fetchData();
  };

  const onAddSwim = (dateStr) => {
    setFormDate(dateStr);
    setShowForm(true);
  };

  const prevMonth = () => {
    if (month === 0) { setMonth(11); setYear(y => y - 1); }
    else setMonth(m => m - 1);
  };
  const nextMonth = () => {
    if (month === 11) { setMonth(0); setYear(y => y + 1); }
    else setMonth(m => m + 1);
  };

  // Stats
  const now = new Date();
  const thisWeekSwims = swims.filter(s => {
    const dt = new Date(s.date);
    const weekAgo = new Date(now);
    weekAgo.setDate(now.getDate() - 7);
    return dt >= weekAgo && dt <= now;
  });
  const weekMinutes = thisWeekSwims.reduce((s, d) => s + d.duration, 0);
  const weekSessions = thisWeekSwims.length;
  const totalSessions = swims.length;
  const totalMinutes = swims.reduce((s, d) => s + d.duration, 0);

  // Adapt training data format for chart reuse
  const chartData = swims.map(s => ({
    ...s,
    attended: true,
    planned: true,
  }));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">🏊‍♂️ My Swim Log</h1>
          <p className="text-slate-500 text-sm mt-1">Calendar-based swim session tracking</p>
        </div>
        <a
          href="/api/export?type=swims"
          className="px-4 py-2 bg-slate-100 text-slate-600 rounded-lg hover:bg-slate-200 text-sm font-medium"
        >
          📥 Export CSV
        </a>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard title="This Week" value={`${weekMinutes} min`} subtitle={`${weekSessions} sessions`} icon="⏱️" color="swim" />
        <StatsCard title="Total Sessions" value={totalSessions} icon="📊" color="green" />
        <StatsCard title="Total Minutes" value={totalMinutes.toLocaleString()} icon="⏳" color="purple" />
        <StatsCard title="Avg Session" value={`${totalSessions > 0 ? Math.round(totalMinutes / totalSessions) : 0} min`} icon="📈" color="amber" />
      </div>

      {/* Chart */}
      <WeeklyVolumeChart data={chartData} />

      {/* Calendar Navigation */}
      <div className="flex items-center justify-between">
        <button onClick={prevMonth} className="px-4 py-2 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 text-sm font-medium">
          ← Previous
        </button>
        <button onClick={nextMonth} className="px-4 py-2 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 text-sm font-medium">
          Next →
        </button>
      </div>

      {/* Calendar */}
      <SwimCalendar swims={swims} year={year} month={month} onAddSwim={onAddSwim} />

      {/* Add Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50 p-4">
          <form onSubmit={handleAdd} className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold text-slate-800 mb-4">
              🏊 Log Swim — {new Date(formDate + 'T00:00').toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">Duration (minutes) *</label>
                <input
                  type="number"
                  value={form.duration}
                  onChange={e => setForm(prev => ({ ...prev, duration: e.target.value }))}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-swim-400 outline-none"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">Distance (meters)</label>
                <input
                  type="number"
                  value={form.distance}
                  onChange={e => setForm(prev => ({ ...prev, distance: e.target.value }))}
                  placeholder="Optional"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-swim-400 outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">Notes</label>
                <input
                  type="text"
                  value={form.notes}
                  onChange={e => setForm(prev => ({ ...prev, notes: e.target.value }))}
                  placeholder="Optional"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-swim-400 outline-none"
                />
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button type="submit" className="flex-1 py-2 bg-swim-600 text-white font-medium rounded-lg hover:bg-swim-700">
                Save
              </button>
              <button type="button" onClick={() => setShowForm(false)} className="flex-1 py-2 bg-slate-100 text-slate-600 font-medium rounded-lg hover:bg-slate-200">
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
