'use client';
import { useState, useEffect, useCallback } from 'react';
import HeightChart from '@/components/HeightChart';

export default function GrowthPage() {
  const [data, setData] = useState([]);
  const [form, setForm] = useState({ date: new Date().toISOString().split('T')[0], height: '', unit: 'in' });

  const fetchData = useCallback(async () => {
    const res = await fetch('/api/height');
    setData(await res.json());
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!form.height) return;
    await fetch('/api/height', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...form, height: parseFloat(form.height) }),
    });
    setForm(prev => ({ ...prev, height: '' }));
    fetchData();
  };

  const handleDelete = async (id) => {
    await fetch('/api/height', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    });
    fetchData();
  };

  const latestHeight = data.length > 0 ? data[data.length - 1] : null;
  const totalGrowth = data.length >= 2 ? (data[data.length - 1].height - data[0].height).toFixed(1) : null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">📏 Emma&apos;s Growth Tracking</h1>
        <p className="text-slate-500 text-sm mt-1">Track height over time</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {latestHeight && (
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5">
            <div className="text-sm text-slate-500">Current Height</div>
            <div className="text-2xl font-bold text-purple-700">
              {Math.floor(latestHeight.height / 12)}&apos;{(latestHeight.height % 12).toFixed(1)}&quot;
            </div>
            <div className="text-xs text-slate-400">{latestHeight.height}&quot; total</div>
          </div>
        )}
        {totalGrowth && (
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5">
            <div className="text-sm text-slate-500">Total Growth</div>
            <div className="text-2xl font-bold text-green-600">+{totalGrowth}&quot;</div>
            <div className="text-xs text-slate-400">Since first entry</div>
          </div>
        )}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5">
          <div className="text-sm text-slate-500">Measurements</div>
          <div className="text-2xl font-bold text-slate-800">{data.length}</div>
          <div className="text-xs text-slate-400">Total entries</div>
        </div>
      </div>

      {/* Chart */}
      {data.length > 1 && <HeightChart data={data} />}

      {/* Add Form */}
      <form onSubmit={handleAdd} className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <h3 className="text-lg font-semibold text-slate-800 mb-4">➕ Add Height Measurement</h3>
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
            <label className="block text-sm font-medium text-slate-600 mb-1">Height (inches)</label>
            <input
              type="number"
              step="0.1"
              value={form.height}
              onChange={e => setForm(prev => ({ ...prev, height: e.target.value }))}
              placeholder="e.g., 61.5"
              className="px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-swim-400 outline-none w-32"
              required
            />
          </div>
          <button type="submit" className="px-5 py-2 bg-purple-600 text-white font-medium rounded-lg hover:bg-purple-700">
            Add
          </button>
        </div>
      </form>

      {/* Entries */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="text-left px-4 py-3 font-semibold text-slate-600">Date</th>
              <th className="text-left px-4 py-3 font-semibold text-slate-600">Height</th>
              <th className="text-left px-4 py-3 font-semibold text-slate-600">Feet/Inches</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {[...data].reverse().map(entry => (
              <tr key={entry.id} className="hover:bg-slate-50">
                <td className="px-4 py-3">{new Date(entry.date).toLocaleDateString()}</td>
                <td className="px-4 py-3 font-mono">{entry.height}&quot;</td>
                <td className="px-4 py-3">{Math.floor(entry.height / 12)}&apos;{(entry.height % 12).toFixed(1)}&quot;</td>
                <td className="px-4 py-3">
                  <button onClick={() => handleDelete(entry.id)} className="text-red-400 hover:text-red-600 text-xs">✕</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
