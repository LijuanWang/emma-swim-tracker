'use client';
import { useState, useEffect, useCallback } from 'react';
import { EVENTS, STANDARD_LEVELS } from '@/lib/constants';

export default function StandardsPage() {
  const [standards, setStandards] = useState({});
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState({});

  const fetchData = useCallback(async () => {
    const res = await fetch('/api/standards');
    const data = await res.json();
    setStandards(data);
    setDraft(JSON.parse(JSON.stringify(data)));
  }, []);
  useEffect(() => { fetchData(); }, [fetchData]);

  const handleSave = async () => {
    await fetch('/api/standards', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(draft) });
    setStandards(JSON.parse(JSON.stringify(draft)));
    setEditing(false);
  };

  const updateStandard = (event, level, value) => {
    setDraft(prev => ({ ...prev, [event]: { ...prev[event], [level]: value } }));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-extrabold text-slate-800">Time Standards</h1>
          <p className="text-slate-400 text-xs mt-0.5">Configure qualification thresholds</p>
        </div>
        <button onClick={() => editing ? handleSave() : setEditing(true)}
          className={`px-4 py-2 rounded-xl text-xs font-bold shadow-lg ${editing ? 'bg-emerald-500 text-white shadow-emerald-500/20' : 'bg-gradient-to-r from-swim-500 to-sky-500 text-white shadow-swim-500/20'}`}>
          {editing ? 'Save Changes' : '✏️ Edit'}
        </button>
      </div>

      {editing && (
        <div className="glass rounded-xl p-3 text-xs text-amber-700 border border-amber-200/60">
          Edit mode — modify times and click Save. Format: mm:ss.ff or ss.ff
        </div>
      )}

      <div className="glass rounded-2xl overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-200/60">
              <th className="text-left px-5 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Event</th>
              {STANDARD_LEVELS.map(level => (
                <th key={level} className="text-center px-4 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider">{level}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100/60">
            {EVENTS.map(event => (
              <tr key={event} className="hover:bg-white/50">
                <td className="px-5 py-3 font-semibold text-slate-700 text-xs">{event}</td>
                {STANDARD_LEVELS.map(level => (
                  <td key={level} className="px-4 py-3 text-center">
                    {editing ? (
                      <input type="text" value={draft[event]?.[level] || ''} onChange={e => updateStandard(event, level, e.target.value)}
                        className="w-24 text-center px-2 py-1.5 bg-slate-50/80 border border-slate-200 rounded-lg text-xs font-mono" />
                    ) : (
                      <span className="font-mono text-slate-600 text-xs">{standards[event]?.[level] || '—'}</span>
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editing && (
        <div className="flex gap-3">
          <button onClick={handleSave} className="px-5 py-2.5 bg-emerald-500 text-white text-sm font-bold rounded-xl">Save</button>
          <button onClick={() => { setDraft(JSON.parse(JSON.stringify(standards))); setEditing(false); }} className="px-5 py-2.5 glass text-slate-500 text-sm font-semibold rounded-xl">Cancel</button>
        </div>
      )}
    </div>
  );
}
