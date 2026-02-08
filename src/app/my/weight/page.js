'use client';
import { useState, useEffect, useCallback } from 'react';
import WeightChart from '@/components/WeightChart';
import CorrelationChart from '@/components/CorrelationChart';
import StatsCard from '@/components/StatsCard';

export default function MyWeightPage() {
  const [weights, setWeights] = useState([]);
  const [swims, setSwims] = useState([]);
  const [form, setForm] = useState({
    date: new Date().toISOString().split('T')[0],
    weight: '',
    unit: 'lbs',
  });

  const fetchData = useCallback(async () => {
    const [wRes, sRes] = await Promise.all([
      fetch('/api/my-weight'),
      fetch('/api/my-swims'),
    ]);
    setWeights(await wRes.json());
    setSwims(await sRes.json());
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!form.weight) return;
    await fetch('/api/my-weight', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...form, weight: parseFloat(form.weight) }),
    });
    setForm(prev => ({ ...prev, weight: '' }));
    fetchData();
  };

  const handleDelete = async (id) => {
    await fetch('/api/my-weight', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    });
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
          <h1 className="text-2xl font-bold text-slate-800">⚖️ My Weight & Analytics</h1>
          <p className="text-slate-500 text-sm mt-1">Track weight and correlate with training</p>
        </div>
        <a
          href="/api/export?type=weight"
          className="px-4 py-2 bg-slate-100 text-slate-600 rounded-lg hover:bg-slate-200 text-sm font-medium"
        >
          📥 Export CSV
        </a>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard title="Current Weight" value={latest ? `${latest.weight} lbs` : '—'} icon="⚖️" color="rose" />
        <StatsCard title="Net Change" value={change ? `${change > 0 ? '+' : ''}${change} lbs` : '—'} icon="📉" color="swim" />
        <StatsCard title="Lowest" value={lowest ? `${lowest} lbs` : '—'} icon="🎯" color="green" />
        <StatsCard title="Entries" value={weights.length} icon="📊" color="purple" />
      </div>

      {/* Charts */}
      {weights.length > 1 && <WeightChart data={weights} />}
      {weights.length > 3 && swims.length > 3 && <CorrelationChart swims={swims} weights={weights} />}

      {/* Add Form */}
      <form onSubmit={handleAdd} className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <h3 className="text-lg font-semibold text-slate-800 mb-4">➕ Log Weight</h3>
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
          <div>
            <label className="block text-sm font-medium text-slate-600 mb-1">Weight (lbs)</label>
            <input
              type="number"
              step="0.1"
              value={form.weight}
              onChange={e => setForm(prev => ({ ...prev, weight: e.target.value }))}
              placeholder="e.g., 175.5"
              className="px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-swim-400 outline-none w-32"
              required
            />
          </div>
          <button type="submit" className="px-5 py-2 bg-rose-500 text-white font-medium rounded-lg hover:bg-rose-600">
            Add
          </button>
        </div>
      </form>

      {/* Recent entries */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 font-semibold text-slate-700 text-sm">
          Weight History
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-slate-200">
              <tr>
                <th className="text-left px-4 py-2 font-medium text-slate-500">Date</th>
                <th className="text-left px-4 py-2 font-medium text-slate-500">Weight</th>
                <th className="text-left px-4 py-2 font-medium text-slate-500">Change</th>
                <th className="px-4 py-2"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {[...weights].reverse().slice(0, 20).map((entry, i, arr) => {
                const prev = arr[i + 1];
                const diff = prev ? (entry.weight - prev.weight).toFixed(1) : null;
                return (
                  <tr key={entry.id} className="hover:bg-slate-50">
                    <td className="px-4 py-2">{new Date(entry.date).toLocaleDateString()}</td>
                    <td className="px-4 py-2 font-mono font-bold">{entry.weight} lbs</td>
                    <td className="px-4 py-2">
                      {diff !== null && (
                        <span className={diff < 0 ? 'text-green-600' : diff > 0 ? 'text-red-500' : 'text-slate-400'}>
                          {diff > 0 ? '+' : ''}{diff}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-2">
                      <button onClick={() => handleDelete(entry.id)} className="text-red-400 hover:text-red-600 text-xs">✕</button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
