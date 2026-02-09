'use client';
import { useState, useEffect, useCallback } from 'react';
import MeetForm from '@/components/MeetForm';
import TimeChart, { PersonalBestChart } from '@/components/TimeChart';
import { QualificationBadgeList } from '@/components/QualificationBadge';
import { EmptyState } from '@/components/StatsCard';
import { getAllQualifications, parseTime } from '@/lib/timeUtils';

export default function MeetsPage() {
  const [meets, setMeets] = useState([]);
  const [standards, setStandards] = useState({});
  const [filter, setFilter] = useState('All');
  const [showForm, setShowForm] = useState(false);

  const fetchData = useCallback(async () => {
    const [meetsRes, stdRes] = await Promise.all([fetch('/api/meets'), fetch('/api/standards')]);
    setMeets(await meetsRes.json());
    setStandards(await stdRes.json());
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleAdd = async (data) => {
    await fetch('/api/meets', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
    fetchData();
    setShowForm(false);
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this result?')) return;
    await fetch('/api/meets', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id }) });
    fetchData();
  };

  const events = ['All', ...new Set(meets.map(m => m.event))];
  const filtered = filter === 'All' ? meets : meets.filter(m => m.event === filter);
  const sorted = [...filtered].sort((a, b) => b.date.localeCompare(a.date));
  const personalBests = {};
  meets.forEach(m => { if (!personalBests[m.event] || parseTime(m.time) < parseTime(personalBests[m.event])) personalBests[m.event] = m.time; });
  const chartEvents = [...new Set(meets.map(m => m.event))];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-extrabold text-slate-800">Meet Results</h1>
          <p className="text-slate-400 text-xs mt-0.5">Track competitions and improvement</p>
        </div>
        <div className="flex gap-2">
          {meets.length > 0 && (
            <a href="/api/export?type=meets" className="px-3 py-2 glass rounded-xl text-xs font-semibold text-slate-500 hover:text-slate-700">📥 CSV</a>
          )}
          <button onClick={() => setShowForm(!showForm)} className="px-4 py-2 bg-gradient-to-r from-swim-500 to-sky-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-swim-500/20 hover:shadow-xl">
            {showForm ? 'Cancel' : '+ Add Result'}
          </button>
        </div>
      </div>

      {showForm && <MeetForm onSubmit={handleAdd} onCancel={() => setShowForm(false)} />}

      {meets.length === 0 && !showForm ? (
        <EmptyState icon="🏁" title="No meet results yet" description="Log your first swim meet result to start tracking performance and personal bests."
          action={<button onClick={() => setShowForm(true)} className="px-5 py-2.5 bg-gradient-to-r from-swim-500 to-sky-500 text-white text-sm font-bold rounded-xl shadow-lg shadow-swim-500/20">+ Add First Result</button>} />
      ) : meets.length > 0 && (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <PersonalBestChart meets={meets} standards={standards} />
            {chartEvents.slice(0, 3).map(event => <TimeChart key={event} meets={meets} event={event} standards={standards} />)}
          </div>

          {events.length > 2 && (
            <div className="flex gap-1.5 flex-wrap">
              {events.map(ev => (
                <button key={ev} onClick={() => setFilter(ev)} className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${filter === ev ? 'bg-swim-600 text-white shadow-sm' : 'glass text-slate-500 hover:text-slate-700'}`}>{ev}</button>
              ))}
            </div>
          )}

          <div className="glass rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead><tr className="border-b border-slate-200/60">
                  {['Date', 'Event', 'Competition', 'Time', 'Standards', '', 'Notes', ''].map(h => (
                    <th key={h} className="text-left px-4 py-3 text-[11px] font-bold text-slate-400 uppercase tracking-wider">{h}</th>
                  ))}
                </tr></thead>
                <tbody className="divide-y divide-slate-100/60">
                  {sorted.map(meet => {
                    const quals = getAllQualifications(meet.time, standards[meet.event]);
                    const isPB = personalBests[meet.event] === meet.time;
                    return (
                      <tr key={meet.id} className="hover:bg-white/50">
                        <td className="px-4 py-3 text-slate-500 text-xs">{new Date(meet.date).toLocaleDateString()}</td>
                        <td className="px-4 py-3 font-semibold text-slate-700">{meet.event}</td>
                        <td className="px-4 py-3 text-slate-500">{meet.competition}</td>
                        <td className="px-4 py-3 font-mono font-extrabold text-swim-600">{meet.time}</td>
                        <td className="px-4 py-3"><QualificationBadgeList qualifications={quals} /></td>
                        <td className="px-4 py-2">{isPB && <span title="Personal Best">⭐</span>}</td>
                        <td className="px-4 py-3 text-slate-400 text-xs max-w-[120px] truncate">{meet.notes}</td>
                        <td className="px-4 py-3"><button onClick={() => handleDelete(meet.id)} className="text-slate-300 hover:text-red-500 text-xs">✕</button></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {chartEvents.length > 3 && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {chartEvents.slice(3).map(event => <TimeChart key={event} meets={meets} event={event} standards={standards} />)}
            </div>
          )}
        </>
      )}
    </div>
  );
}
