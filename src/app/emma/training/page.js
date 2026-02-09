'use client';
import { useState, useEffect, useCallback } from 'react';
import { WeeklyVolumeChart, AttendanceChart } from '@/components/TrainingChart';
import StatsCard, { EmptyState } from '@/components/StatsCard';

export default function TrainingPage() {
  const [data, setData] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ date: new Date().toISOString().split('T')[0], planned: true, attended: true, duration: 90, notes: '' });

  const fetchData = useCallback(async () => { setData(await (await fetch('/api/training')).json()); }, []);
  useEffect(() => { fetchData(); }, [fetchData]);

  const handleAdd = async (e) => {
    e.preventDefault();
    await fetch('/api/training', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
    setForm(prev => ({ ...prev, notes: '' }));
    setShowForm(false);
    fetchData();
  };

  const now = new Date();
  const weekAgo = new Date(now); weekAgo.setDate(now.getDate() - 7);
  const thisWeek = data.filter(d => { const dt = new Date(d.date); return dt >= weekAgo && dt <= now; });
  const thisMonth = data.filter(d => d.date.startsWith(now.toISOString().substring(0, 7)));
  const weeklyMinutes = thisWeek.filter(d => d.attended).reduce((s, d) => s + (d.duration || 0), 0);
  const monthPlanned = thisMonth.filter(d => d.planned).length;
  const monthAttendance = monthPlanned > 0 ? Math.round((thisMonth.filter(d => d.attended).length / monthPlanned) * 100) : 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-extrabold text-slate-800">Training</h1>
          <p className="text-slate-400 text-xs mt-0.5">Practice attendance and volume</p>
        </div>
        <div className="flex gap-2">
          {data.length > 0 && <a href="/api/export?type=training" className="px-3 py-2 glass rounded-xl text-xs font-semibold text-slate-500">📥 CSV</a>}
          <button onClick={() => setShowForm(!showForm)} className="px-4 py-2 bg-gradient-to-r from-emerald-500 to-teal-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-emerald-500/20">
            {showForm ? 'Cancel' : '+ Log Session'}
          </button>
        </div>
      </div>

      {showForm && (
        <form onSubmit={handleAdd} className="glass rounded-2xl p-6">
          <div className="flex flex-wrap gap-4 items-end">
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Date</label>
              <input type="date" value={form.date} onChange={e => setForm(prev => ({ ...prev, date: e.target.value }))} className="px-3 py-2.5 bg-slate-50/80 border border-slate-200 rounded-xl text-sm" />
            </div>
            <div className="flex items-center gap-4 pb-0.5">
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.planned} onChange={e => setForm(prev => ({ ...prev, planned: e.target.checked }))} className="rounded" /> Planned</label>
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.attended} onChange={e => setForm(prev => ({ ...prev, attended: e.target.checked }))} className="rounded" /> Attended</label>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Duration</label>
              <input type="number" value={form.duration} onChange={e => setForm(prev => ({ ...prev, duration: parseInt(e.target.value) || 0 }))} className="px-3 py-2.5 bg-slate-50/80 border border-slate-200 rounded-xl text-sm w-20" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Notes</label>
              <input type="text" value={form.notes} onChange={e => setForm(prev => ({ ...prev, notes: e.target.value }))} placeholder="Optional" className="px-3 py-2.5 bg-slate-50/80 border border-slate-200 rounded-xl text-sm" />
            </div>
            <button type="submit" className="px-5 py-2.5 bg-emerald-600 text-white text-sm font-bold rounded-xl">Save</button>
          </div>
        </form>
      )}

      {data.length === 0 && !showForm ? (
        <EmptyState icon="📋" title="No training sessions yet" description="Start logging practice sessions to track attendance and training volume."
          action={<button onClick={() => setShowForm(true)} className="px-5 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-500 text-white text-sm font-bold rounded-xl shadow-lg">+ Log First Session</button>} />
      ) : data.length > 0 && (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatsCard title="This Week" value={`${weeklyMinutes} min`} icon="⏱️" color="swim" />
            <StatsCard title="Attendance" value={`${monthAttendance}%`} icon="📅" color="green" />
            <StatsCard title="Total Sessions" value={data.filter(d => d.attended).length} icon="🏊" color="purple" />
            <StatsCard title="Skipped" value={data.filter(d => d.planned && !d.attended).length} icon="⚠️" color="rose" />
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <WeeklyVolumeChart data={data} />
            <AttendanceChart data={data} />
          </div>
          <div className="glass rounded-2xl overflow-hidden">
            <div className="px-5 py-3 border-b border-slate-200/60 text-xs font-bold text-slate-400 uppercase tracking-wider">Recent (last 20)</div>
            <table className="w-full text-sm">
              <tbody className="divide-y divide-slate-100/60">
                {[...data].reverse().slice(0, 20).map(entry => (
                  <tr key={entry.id} className="hover:bg-white/50">
                    <td className="px-5 py-3 text-slate-500 text-xs w-28">{new Date(entry.date).toLocaleDateString()}</td>
                    <td className="px-3 py-3">{entry.attended ? <span className="text-emerald-500 text-xs font-bold">✓ Attended</span> : entry.planned ? <span className="text-red-400 text-xs font-bold">✗ Missed</span> : <span className="text-slate-300 text-xs">—</span>}</td>
                    <td className="px-3 py-3 font-mono text-xs text-slate-600">{entry.attended ? `${entry.duration} min` : ''}</td>
                    <td className="px-3 py-3 text-slate-400 text-xs">{entry.notes}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
