'use client';
import { useState } from 'react';

export default function SwimCalendar({ swims, year, month, onAddSwim }) {
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const monthName = new Date(year, month).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  const swimMap = {};
  swims.forEach(s => {
    const d = new Date(s.date);
    if (d.getFullYear() === year && d.getMonth() === month) {
      swimMap[d.getDate()] = s;
    }
  });

  const days = [];
  for (let i = 0; i < firstDay; i++) days.push(null);
  for (let d = 1; d <= daysInMonth; d++) days.push(d);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5">
      <h3 className="text-lg font-semibold text-slate-800 mb-4">🗓️ {monthName}</h3>
      <div className="grid grid-cols-7 gap-1">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
          <div key={d} className="text-center text-xs font-medium text-slate-400 py-1">{d}</div>
        ))}
        {days.map((day, i) => {
          const swim = day ? swimMap[day] : null;
          const dateStr = day ? `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}` : null;
          const isToday = day && dateStr === new Date().toISOString().split('T')[0];
          return (
            <div
              key={i}
              onClick={() => day && !swim && onAddSwim(dateStr)}
              className={`relative min-h-[60px] p-1 rounded-lg text-xs cursor-pointer transition-colors ${
                !day ? '' :
                swim ? 'bg-swim-50 border border-swim-200 hover:bg-swim-100' :
                'bg-slate-50 hover:bg-slate-100 border border-transparent'
              } ${isToday ? 'ring-2 ring-swim-400' : ''}`}
            >
              {day && (
                <>
                  <span className={`font-medium ${swim ? 'text-swim-700' : 'text-slate-600'}`}>{day}</span>
                  {swim && (
                    <div className="mt-0.5">
                      <div className="text-swim-600 font-semibold">{swim.duration}min</div>
                      {swim.distance > 0 && <div className="text-slate-400">{swim.distance}m</div>}
                    </div>
                  )}
                </>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
