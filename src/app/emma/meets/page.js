'use client';
import { useState, useEffect, useCallback } from 'react';
import MeetForm from '@/components/MeetForm';
import TimeChart, { PersonalBestChart } from '@/components/TimeChart';
import { QualificationBadgeList } from '@/components/QualificationBadge';
import { getAllQualifications, parseTime } from '@/lib/timeUtils';

export default function MeetsPage() {
  const [meets, setMeets] = useState([]);
  const [standards, setStandards] = useState({});
  const [filter, setFilter] = useState('All');
  const [showForm, setShowForm] = useState(false);

  const fetchData = useCallback(async () => {
    const [meetsRes, stdRes] = await Promise.all([
      fetch('/api/meets'),
      fetch('/api/standards'),
    ]);
    setMeets(await meetsRes.json());
    setStandards(await stdRes.json());
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleAdd = async (data) => {
    await fetch('/api/meets', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    fetchData();
    setShowForm(false);
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this result?')) return;
    await fetch('/api/meets', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    });
    fetchData();
  };

  const events = ['All', ...new Set(meets.map(m => m.event))];
  const filtered = filter === 'All' ? meets : meets.filter(m => m.event === filter);
  const sorted = [...filtered].sort((a, b) => b.date.localeCompare(a.date));

  // Find personal bests per event
  const personalBests = {};
  meets.forEach(m => {
    if (!personalBests[m.event] || parseTime(m.time) < parseTime(personalBests[m.event])) {
      personalBests[m.event] = m.time;
    }
  });

  const chartEvents = [...new Set(meets.map(m => m.event))];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">🏊 Emma&apos;s Meet Results</h1>
          <p className="text-slate-500 text-sm mt-1">Track competitions and improvement over time</p>
        </div>
        <div className="flex gap-2">
          <a
            href="/api/export?type=meets"
            className="px-4 py-2 bg-slate-100 text-slate-600 rounded-lg hover:bg-slate-200 text-sm font-medium"
          >
            📥 Export CSV
          </a>
          <button
            onClick={() => setShowForm(!showForm)}
            className="px-4 py-2 bg-swim-600 text-white rounded-lg hover:bg-swim-700 text-sm font-medium"
          >
            {showForm ? 'Cancel' : '➕ Add Result'}
          </button>
        </div>
      </div>

      {showForm && <MeetForm onSubmit={handleAdd} onCancel={() => setShowForm(false)} />}

      {/* Personal Bests + Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <PersonalBestChart meets={meets} standards={standards} />
        {chartEvents.slice(0, 3).map(event => (
          <TimeChart key={event} meets={meets} event={event} standards={standards} />
        ))}
      </div>

      {/* Filter */}
      <div className="flex gap-2 flex-wrap">
        {events.map(ev => (
          <button
            key={ev}
            onClick={() => setFilter(ev)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              filter === ev ? 'bg-swim-600 text-white' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            {ev}
          </button>
        ))}
      </div>

      {/* Results Table */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="text-left px-4 py-3 font-semibold text-slate-600">Date</th>
                <th className="text-left px-4 py-3 font-semibold text-slate-600">Event</th>
                <th className="text-left px-4 py-3 font-semibold text-slate-600">Competition</th>
                <th className="text-left px-4 py-3 font-semibold text-slate-600">Time</th>
                <th className="text-left px-4 py-3 font-semibold text-slate-600">Standards</th>
                <th className="text-left px-4 py-3 font-semibold text-slate-600">PB</th>
                <th className="text-left px-4 py-3 font-semibold text-slate-600">Notes</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {sorted.map(meet => {
                const quals = getAllQualifications(meet.time, standards[meet.event]);
                const isPB = personalBests[meet.event] === meet.time;
                return (
                  <tr key={meet.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 text-slate-600">{new Date(meet.date).toLocaleDateString()}</td>
                    <td className="px-4 py-3 font-medium text-slate-800">{meet.event}</td>
                    <td className="px-4 py-3 text-slate-600">{meet.competition}</td>
                    <td className="px-4 py-3 font-mono font-bold text-swim-700">{meet.time}</td>
                    <td className="px-4 py-3"><QualificationBadgeList qualifications={quals} /></td>
                    <td className="px-4 py-3">
                      {isPB && <span className="text-amber-500 font-bold text-lg" title="Personal Best">⭐</span>}
                    </td>
                    <td className="px-4 py-3 text-slate-500 text-xs max-w-[150px] truncate">{meet.notes}</td>
                    <td className="px-4 py-3">
                      <button onClick={() => handleDelete(meet.id)} className="text-red-400 hover:text-red-600 text-xs">✕</button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Additional Charts */}
      {chartEvents.length > 3 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {chartEvents.slice(3).map(event => (
            <TimeChart key={event} meets={meets} event={event} standards={standards} />
          ))}
        </div>
      )}
    </div>
  );
}
