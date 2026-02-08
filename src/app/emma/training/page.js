'use client';
import { useState, useEffect, useCallback } from 'react';
import { WeeklyVolumeChart, AttendanceChart } from '@/components/TrainingChart';
import StatsCard from '@/components/StatsCard';

export default function TrainingPage() {
  const [data, setData] = useState([]);
  const [form, setForm] = useState({
    date: new Date().toISOString().split('T')[0],
    planned: true,
    attended: true,
    duration: 90,
    notes: '',
  });

  const fetchData = useCallback(async () => {
    const res = await fetch('/api/training');
    setData(await res.json());
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleAdd = async (e) => {
    e.preventDefault();
    await fetch('/api/training', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    setForm(prev => ({ ...prev, notes: '' }));
    fetchData();
  };

  // Stats
  const now = new Date();
  const thisWeek = data.filter(d => {
    const dt = new Date(d.date);
    const weekAgo = new Date(now);
    weekAgo.setDate(now.getDate() - 7);
    return dt >= weekAgo && dt <= now;
  });
  const thisMonth = data.filter(d => d.date.startsWith(now.toISOString().substring(0, 7)));

  const weeklyMinutes = thisWeek.filter(d => d.attended).reduce((s, d) => s + (d.duration || 0), 0);
  const monthAttendance = thisMonth.length > 0
    ? Math.round((thisMonth.filter(d => d.attended).length / thisMonth.filter(d => d.planned).length) * 100)
    : 0;
  const totalSkipped = data.filter(d => d.planned && !d.attended).length;
  const totalAttended = data.filter(d => d.attended).length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">📋 Emma&apos;s Training</h1>
          <p className="text-slate-500 text-sm mt-1">Track practice attendance and training volume</p>
        </div>
        <a
          href="/api/export?type=training"
          className="px-4 py-2 bg-slate-100 text-slate-600 rounded-lg hover:bg-slate-200 text-sm font-medium"
        >
          📥 Export CSV
        </a>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard title="This Week" value={`${weeklyMinutes} min`} icon="⏱️" color="swim" />
        <StatsCard title="Monthly Attendance" value={`${monthAttendance}%`} icon="📅" color="green" />
        <StatsCard title="Total Sessions" value={totalAttended} icon="🏊" color="purple" />
        <StatsCard title="Skipped Sessions" value={totalSkipped} icon="⚠️" color="rose" />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <WeeklyVolumeChart data={data} />
        <AttendanceChart data={data} />
      </div>

      {/* Add Form */}
      <form onSubmit={handleAdd} className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <h3 className="text-lg font-semibold text-slate-800 mb-4">➕ Log Training Session</h3>
        <div className="flex flex-wrap gap-4 items-end">
          <div>
            <label className="block text-sm font-medium text-slate-600 mb-1">Date</label>
            <input
              type="date"
              value={form.date}
              onChange={e => setForm(prev => ({ ...prev, date: e.target.value }))}
              className="px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-swim-400 outline-none"
            />
          </div>
          <div className="flex items-center gap-4">
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={form.planned}
                onChange={e => setForm(prev => ({ ...prev, planned: e.target.checked }))}
                className="rounded text-swim-600"
              />
              Planned
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={form.attended}
                onChange={e => setForm(prev => ({ ...prev, attended: e.target.checked }))}
                className="rounded text-swim-600"
              />
              Attended
            </label>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-600 mb-1">Duration (min)</label>
            <input
              type="number"
              value={form.duration}
              onChange={e => setForm(prev => ({ ...prev, duration: parseInt(e.target.value) || 0 }))}
              className="px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-swim-400 outline-none w-24"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-600 mb-1">Notes</label>
            <input
              type="text"
              value={form.notes}
              onChange={e => setForm(prev => ({ ...prev, notes: e.target.value }))}
              placeholder="Optional"
              className="px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-swim-400 outline-none"
            />
          </div>
          <button type="submit" className="px-5 py-2 bg-swim-600 text-white font-medium rounded-lg hover:bg-swim-700">
            Add
          </button>
        </div>
      </form>

      {/* Recent entries */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 font-semibold text-slate-700 text-sm">
          Recent Sessions (last 20)
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-slate-200">
              <tr>
                <th className="text-left px-4 py-2 font-medium text-slate-500">Date</th>
                <th className="text-left px-4 py-2 font-medium text-slate-500">Planned</th>
                <th className="text-left px-4 py-2 font-medium text-slate-500">Attended</th>
                <th className="text-left px-4 py-2 font-medium text-slate-500">Duration</th>
                <th className="text-left px-4 py-2 font-medium text-slate-500">Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {[...data].reverse().slice(0, 20).map(entry => (
                <tr key={entry.id} className="hover:bg-slate-50">
                  <td className="px-4 py-2">{new Date(entry.date).toLocaleDateString()}</td>
                  <td className="px-4 py-2">{entry.planned ? '✅' : '—'}</td>
                  <td className="px-4 py-2">{entry.attended ? '✅' : '❌'}</td>
                  <td className="px-4 py-2 font-mono">{entry.attended ? `${entry.duration} min` : '—'}</td>
                  <td className="px-4 py-2 text-slate-500 text-xs">{entry.notes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
