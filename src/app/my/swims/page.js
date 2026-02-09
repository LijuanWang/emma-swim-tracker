'use client';
import { useState, useEffect, useCallback } from 'react';
import SwimCalendar from '@/components/SwimCalendar';
import { WeeklyVolumeChart } from '@/components/TrainingChart';
import StatsCard, { EmptyState } from '@/components/StatsCard';

export default function MySwims() {
  const [swims, setSwims] = useState([]);
  const [year, setYear] = useState(new Date().getFullYear());
  const [month, setMonth] = useState(new Date().getMonth());
  const [showForm, setShowForm] = useState(false);
  const [formDate, setFormDate] = useState('');
  const [form, setForm] = useState({ duration: 60, distance: '', notes: '' });

  const fetchData = useCallback(async () => { setSwims(await (await fetch('/api/my-swims')).json()); }, []);
  useEffect(() => { fetchData(); }, [fetchData]);

  const handleAdd = async (e) => {
    e.preventDefault();
    await fetch('/api/my-swims', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ date: formDate, duration: parseInt(form.duration) || 0, distance: parseInt(form.distance) || 0, notes: form.notes }) });
    setShowForm(false);
    setForm({ duration: 60, distance: '', notes: '' });
    fetchData();
  };

  const onAddSwim = (dateStr) => { setFormDate(dateStr); setShowForm(true); };
  const prevMonth = () => { if (month === 0) { setMonth(11); setYear(y => y - 1); } else setMonth(m => m - 1); };
  const nextMonth = () => { if (month === 11) { setMonth(0); setYear(y => y + 1); } else setMonth(m => m + 1); };

  const now = new Date();
  const weekAgo = new Date(now); weekAgo.setDate(now.getDate() - 7);
  const thisWeekSwims = swims.filter(s => { const dt = new Date(s.date); return dt >= weekAgo && dt <= now; });
  const weekMinutes = thisWeekSwims.reduce((s, d) => s + d.duration, 0);
  const totalMinutes = swims.reduce((s, d) => s + d.duration, 0);
  const chartData = swims.map(s => ({ ...s, attended: true, planned: true }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-extrabold text-slate-800">My Swim Log</h1>
        <p className="text-slate-400 text-xs mt-0.5">Click any empty day on the calendar to log a swim</p>
      </div>

      {swims.length === 0 ? (
        <>
          <div className="flex items-center justify-between">
            <button onClick={prevMonth} className="px-3 py-2 glass rounded-xl text-xs font-semibold text-slate-500">← Prev</button>
            <button onClick={nextMonth} className="px-3 py-2 glass rounded-xl text-xs font-semibold text-slate-500">Next →</button>
          </div>
          <SwimCalendar swims={swims} year={year} month={month} onAddSwim={onAddSwim} />
        </>
      ) : (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatsCard title="This Week" value={`${weekMinutes} min`} subtitle={`${thisWeekSwims.length} sessions`} icon="⏱️" color="swim" />
            <StatsCard title="Total Sessions" value={swims.length} icon="📊" color="green" />
            <StatsCard title="Total Time" value={`${totalMinutes.toLocaleString()} min`} icon="⏳" color="purple" />
            <StatsCard title="Avg Session" value={`${swims.length > 0 ? Math.round(totalMinutes / swims.length) : 0} min`} icon="📈" color="amber" />
          </div>
          <WeeklyVolumeChart data={chartData} />
          <div className="flex items-center justify-between">
            <button onClick={prevMonth} className="px-3 py-2 glass rounded-xl text-xs font-semibold text-slate-500">← Prev</button>
            <button onClick={nextMonth} className="px-3 py-2 glass rounded-xl text-xs font-semibold text-slate-500">Next →</button>
          </div>
          <SwimCalendar swims={swims} year={year} month={month} onAddSwim={onAddSwim} />
        </>
      )}

      {/* Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/20 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={() => setShowForm(false)}>
          <form onSubmit={handleAdd} onClick={e => e.stopPropagation()} className="bg-white rounded-2xl shadow-2xl p-7 w-full max-w-sm">
            <h3 className="text-lg font-extrabold text-slate-800 mb-1">Log Swim</h3>
            <p className="text-xs text-slate-400 mb-5">{new Date(formDate + 'T00:00').toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</p>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Duration (min) *</label>
                <input type="number" value={form.duration} onChange={e => setForm(prev => ({ ...prev, duration: e.target.value }))} className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm" required />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Distance (m)</label>
                <input type="number" value={form.distance} onChange={e => setForm(prev => ({ ...prev, distance: e.target.value }))} placeholder="Optional" className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Notes</label>
                <input type="text" value={form.notes} onChange={e => setForm(prev => ({ ...prev, notes: e.target.value }))} placeholder="Optional" className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm" />
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button type="submit" className="flex-1 py-2.5 bg-gradient-to-r from-swim-500 to-sky-500 text-white font-bold rounded-xl text-sm shadow-lg shadow-swim-500/20">Save</button>
              <button type="button" onClick={() => setShowForm(false)} className="flex-1 py-2.5 bg-slate-100 text-slate-500 font-semibold rounded-xl text-sm">Cancel</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
