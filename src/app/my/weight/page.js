'use client';
import { useState, useEffect, useCallback } from 'react';
import WeightChart from '@/components/WeightChart';
import CorrelationChart from '@/components/CorrelationChart';
import StatsCard, { EmptyState } from '@/components/StatsCard';

export default function MyWeightPage() {
  const [weights, setWeights] = useState([]);
  const [swims, setSwims] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ date: new Date().toISOString().split('T')[0], weight: '', unit: 'lbs' });

  const fetchData = useCallback(async () => {
    const [wRes, sRes] = await Promise.all([fetch('/api/my-weight'), fetch('/api/my-swims')]);
    setWeights(await wRes.json());
    setSwims(await sRes.json());
  }, []);
  useEffect(() => { fetchData(); }, [fetchData]);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!form.weight) return;
    await fetch('/api/my-weight', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...form, weight: parseFloat(form.weight) }) });
    setForm(prev => ({ ...prev, weight: '' }));
    setShowForm(false);
    fetchData();
  };

  const handleDelete = async (id) => {
    await fetch('/api/my-weight', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id }) });
    fetchData();
  };

  const latest = weights.length > 0 ? weights[weights.length - 1] : null;
  const first = weights.length > 0 ? weights[0] : null;
  const change = latest && first ? (latest.weight - first.weight).toFixed(1) : null;
  const lowest = weights.length > 0 ? Math.min(...weights.map(w => w.weight)).toFixed(1) : null;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-extrabold text-slate-800">Weight & Analytics</h1>
          <p className="text-slate-400 text-xs mt-0.5">Track weight and correlate with training</p>
        </div>
        <div className="flex gap-2">
          {weights.length > 0 && <a href="/api/export?type=weight" className="px-3 py-2 glass rounded-xl text-xs font-semibold text-slate-500">📥 CSV</a>}
          <button onClick={() => setShowForm(!showForm)} className="px-4 py-2 bg-gradient-to-r from-rose-500 to-pink-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-rose-500/20">
            {showForm ? 'Cancel' : '+ Log Weight'}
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
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Weight (lbs)</label>
              <input type="number" step="0.1" value={form.weight} onChange={e => setForm(prev => ({ ...prev, weight: e.target.value }))} placeholder="175.5" className="px-3 py-2.5 bg-slate-50/80 border border-slate-200 rounded-xl text-sm w-28" required />
            </div>
            <button type="submit" className="px-5 py-2.5 bg-rose-500 text-white text-sm font-bold rounded-xl">Save</button>
          </div>
        </form>
      )}

      {weights.length === 0 && !showForm ? (
        <EmptyState icon="⚖️" title="No weight entries yet" description="Start tracking your weight to see trends and correlations with training."
          action={<button onClick={() => setShowForm(true)} className="px-5 py-2.5 bg-gradient-to-r from-rose-500 to-pink-500 text-white text-sm font-bold rounded-xl shadow-lg">+ Log First Entry</button>} />
      ) : weights.length > 0 && (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatsCard title="Current" value={latest ? `${latest.weight} lbs` : '—'} icon="⚖️" color="rose" />
            <StatsCard title="Net Change" value={change ? `${change > 0 ? '+' : ''}${change} lbs` : '—'} icon="📉" color="swim" />
            <StatsCard title="Lowest" value={lowest ? `${lowest} lbs` : '—'} icon="🎯" color="green" />
            <StatsCard title="Entries" value={weights.length} icon="📊" color="purple" />
          </div>
          {weights.length > 1 && <WeightChart data={weights} />}
          {weights.length > 3 && swims.length > 3 && <CorrelationChart swims={swims} weights={weights} />}
          <div className="glass rounded-2xl overflow-hidden">
            <div className="px-5 py-3 border-b border-slate-200/60 text-xs font-bold text-slate-400 uppercase tracking-wider">Weight History</div>
            <table className="w-full text-sm">
              <tbody className="divide-y divide-slate-100/60">
                {[...weights].reverse().slice(0, 20).map((entry, i, arr) => {
                  const prev = arr[i + 1];
                  const diff = prev ? (entry.weight - prev.weight).toFixed(1) : null;
                  return (
                    <tr key={entry.id} className="hover:bg-white/50">
                      <td className="px-5 py-3 text-slate-500 text-xs w-28">{new Date(entry.date).toLocaleDateString()}</td>
                      <td className="px-3 py-3 font-mono font-bold text-slate-700">{entry.weight} lbs</td>
                      <td className="px-3 py-3">
                        {diff !== null && <span className={diff < 0 ? 'text-emerald-500 text-xs font-bold' : diff > 0 ? 'text-red-400 text-xs font-bold' : 'text-slate-300 text-xs'}>
                          {diff > 0 ? '+' : ''}{diff}
                        </span>}
                      </td>
                      <td className="px-3 py-3"><button onClick={() => handleDelete(entry.id)} className="text-red-300 hover:text-red-500 text-xs">✕</button></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
