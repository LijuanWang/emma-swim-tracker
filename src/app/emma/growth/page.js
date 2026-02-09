'use client';
import { useState, useEffect, useCallback } from 'react';
import HeightChart from '@/components/HeightChart';
import { EmptyState } from '@/components/StatsCard';

export default function GrowthPage() {
  const [data, setData] = useState([]);
  const [form, setForm] = useState({ date: new Date().toISOString().split('T')[0], height: '', unit: 'in' });
  const [showForm, setShowForm] = useState(false);

  const fetchData = useCallback(async () => {
    const res = await fetch('/api/height');
    setData(await res.json());
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!form.height) return;
    await fetch('/api/height', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...form, height: parseFloat(form.height) }) });
    setForm(prev => ({ ...prev, height: '' }));
    setShowForm(false);
    fetchData();
  };

  const handleDelete = async (id) => {
    await fetch('/api/height', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id }) });
    fetchData();
  };

  const latest = data.length > 0 ? data[data.length - 1] : null;
  const growth = data.length >= 2 ? (data[data.length - 1].height - data[0].height).toFixed(1) : null;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-extrabold text-slate-800">Growth Tracking</h1>
          <p className="text-slate-400 text-xs mt-0.5">Track height over time</p>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="px-4 py-2 bg-gradient-to-r from-violet-500 to-purple-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-violet-500/20">
          {showForm ? 'Cancel' : '+ Add Height'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleAdd} className="glass rounded-2xl p-6">
          <div className="flex flex-wrap gap-4 items-end">
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Date</label>
              <input type="date" value={form.date} onChange={e => setForm(prev => ({ ...prev, date: e.target.value }))} className="px-3 py-2.5 bg-slate-50/80 border border-slate-200 rounded-xl text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Height (inches)</label>
              <input type="number" step="0.1" value={form.height} onChange={e => setForm(prev => ({ ...prev, height: e.target.value }))} placeholder="61.5" className="px-3 py-2.5 bg-slate-50/80 border border-slate-200 rounded-xl text-sm w-28" required />
            </div>
            <button type="submit" className="px-5 py-2.5 bg-violet-600 text-white text-sm font-bold rounded-xl hover:bg-violet-700">Save</button>
          </div>
        </form>
      )}

      {data.length === 0 && !showForm ? (
        <EmptyState icon="📏" title="No measurements yet" description="Add a height measurement to start tracking growth over time."
          action={<button onClick={() => setShowForm(true)} className="px-5 py-2.5 bg-gradient-to-r from-violet-500 to-purple-500 text-white text-sm font-bold rounded-xl shadow-lg shadow-violet-500/20">+ Add First Measurement</button>} />
      ) : data.length > 0 && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="glass rounded-2xl p-5">
              <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">Current Height</div>
              <div className="text-2xl font-extrabold text-violet-600 mt-1">{Math.floor(latest.height / 12)}&apos;{(latest.height % 12).toFixed(1)}&quot;</div>
              <div className="text-xs text-slate-400 mt-0.5">{latest.height}&quot;</div>
            </div>
            {growth && (
              <div className="glass rounded-2xl p-5">
                <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Growth</div>
                <div className="text-2xl font-extrabold text-emerald-600 mt-1">+{growth}&quot;</div>
                <div className="text-xs text-slate-400 mt-0.5">Since first entry</div>
              </div>
            )}
            <div className="glass rounded-2xl p-5">
              <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">Measurements</div>
              <div className="text-2xl font-extrabold text-slate-800 mt-1">{data.length}</div>
            </div>
          </div>

          {data.length > 1 && <HeightChart data={data} />}

          <div className="glass rounded-2xl overflow-hidden">
            <table className="w-full text-sm">
              <thead><tr className="border-b border-slate-200/60">
                {['Date', 'Height', 'Feet/Inches', ''].map(h => <th key={h} className="text-left px-4 py-3 text-[11px] font-bold text-slate-400 uppercase tracking-wider">{h}</th>)}
              </tr></thead>
              <tbody className="divide-y divide-slate-100/60">
                {[...data].reverse().map(entry => (
                  <tr key={entry.id} className="hover:bg-white/50">
                    <td className="px-4 py-3 text-slate-500">{new Date(entry.date).toLocaleDateString()}</td>
                    <td className="px-4 py-3 font-mono font-bold">{entry.height}&quot;</td>
                    <td className="px-4 py-3 text-slate-600">{Math.floor(entry.height / 12)}&apos;{(entry.height % 12).toFixed(1)}&quot;</td>
                    <td className="px-4 py-3"><button onClick={() => handleDelete(entry.id)} className="text-slate-300 hover:text-red-500 text-xs">✕</button></td>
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
