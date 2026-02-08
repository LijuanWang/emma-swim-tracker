'use client';
import { useState } from 'react';
import { EVENTS } from '@/lib/constants';

export default function MeetForm({ onSubmit, initialData, onCancel }) {
  const [form, setForm] = useState(initialData || {
    date: new Date().toISOString().split('T')[0],
    event: '50 Free',
    competition: '',
    time: '',
    location: '',
    notes: '',
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.time || !form.competition) return;
    onSubmit(form);
    if (!initialData) {
      setForm(prev => ({ ...prev, time: '', notes: '', event: '50 Free' }));
    }
  };

  const update = (field, value) => setForm(prev => ({ ...prev, [field]: value }));

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
      <h3 className="text-lg font-semibold text-slate-800 mb-4">
        {initialData ? 'Edit Meet Result' : '➕ Log Meet Result'}
      </h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-600 mb-1">Date *</label>
          <input
            type="date"
            value={form.date}
            onChange={e => update('date', e.target.value)}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-swim-400 focus:border-swim-400 outline-none"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-600 mb-1">Event *</label>
          <select
            value={form.event}
            onChange={e => update('event', e.target.value)}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-swim-400 focus:border-swim-400 outline-none"
          >
            {EVENTS.map(ev => <option key={ev} value={ev}>{ev}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-600 mb-1">Competition *</label>
          <input
            type="text"
            value={form.competition}
            onChange={e => update('competition', e.target.value)}
            placeholder="e.g., Winter Classic"
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-swim-400 focus:border-swim-400 outline-none"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-600 mb-1">Time (mm:ss.ff) *</label>
          <input
            type="text"
            value={form.time}
            onChange={e => update('time', e.target.value)}
            placeholder="e.g., 1:05.34 or 32.45"
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-swim-400 focus:border-swim-400 outline-none"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-600 mb-1">Location</label>
          <input
            type="text"
            value={form.location}
            onChange={e => update('location', e.target.value)}
            placeholder="e.g., City Aquatic Center"
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-swim-400 focus:border-swim-400 outline-none"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-600 mb-1">Notes</label>
          <input
            type="text"
            value={form.notes}
            onChange={e => update('notes', e.target.value)}
            placeholder="Optional notes"
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-swim-400 focus:border-swim-400 outline-none"
          />
        </div>
      </div>
      <div className="flex gap-3 mt-5">
        <button
          type="submit"
          className="px-5 py-2 bg-swim-600 text-white font-medium rounded-lg hover:bg-swim-700 transition-colors"
        >
          {initialData ? 'Update' : 'Add Result'}
        </button>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="px-5 py-2 bg-slate-100 text-slate-600 font-medium rounded-lg hover:bg-slate-200 transition-colors"
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
