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
    await fetch('/api/standards', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(draft),
    });
    setStandards(JSON.parse(JSON.stringify(draft)));
    setEditing(false);
  };

  const updateStandard = (event, level, value) => {
    setDraft(prev => ({
      ...prev,
      [event]: { ...prev[event], [level]: value },
    }));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">🏅 Time Standards</h1>
          <p className="text-slate-500 text-sm mt-1">Configure qualification time standards for each event</p>
        </div>
        <button
          onClick={() => editing ? handleSave() : setEditing(true)}
          className={`px-4 py-2 rounded-lg text-sm font-medium ${
            editing
              ? 'bg-green-600 text-white hover:bg-green-700'
              : 'bg-swim-600 text-white hover:bg-swim-700'
          }`}
        >
          {editing ? '💾 Save Changes' : '✏️ Edit Standards'}
        </button>
      </div>

      {editing && (
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-sm text-amber-800">
          ⚠️ Edit mode — modify times below and click Save. Format: mm:ss.ff or ss.ff
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="text-left px-4 py-3 font-semibold text-slate-600">Event</th>
                {STANDARD_LEVELS.map(level => (
                  <th key={level} className="text-center px-4 py-3 font-semibold text-slate-600">
                    {level === '3A' && '🥈'} {level === '4A' && '🥇'} {level === 'Sectionals' && '⭐'} {level}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {EVENTS.map(event => (
                <tr key={event} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium text-slate-800">{event}</td>
                  {STANDARD_LEVELS.map(level => (
                    <td key={level} className="px-4 py-3 text-center">
                      {editing ? (
                        <input
                          type="text"
                          value={draft[event]?.[level] || ''}
                          onChange={e => updateStandard(event, level, e.target.value)}
                          className="w-24 text-center px-2 py-1 border border-slate-300 rounded-lg text-sm font-mono focus:ring-2 focus:ring-swim-400 outline-none"
                        />
                      ) : (
                        <span className="font-mono text-slate-700">
                          {standards[event]?.[level] || '—'}
                        </span>
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {editing && (
        <div className="flex gap-3">
          <button
            onClick={handleSave}
            className="px-5 py-2 bg-green-600 text-white font-medium rounded-lg hover:bg-green-700"
          >
            💾 Save Changes
          </button>
          <button
            onClick={() => { setDraft(JSON.parse(JSON.stringify(standards))); setEditing(false); }}
            className="px-5 py-2 bg-slate-100 text-slate-600 font-medium rounded-lg hover:bg-slate-200"
          >
            Cancel
          </button>
        </div>
      )}
    </div>
  );
}
