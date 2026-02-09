'use client';

export default function SwimCalendar({ swims, year, month, onAddSwim }) {
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const monthName = new Date(year, month).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  const swimMap = {};
  swims.forEach(s => {
    const d = new Date(s.date);
    if (d.getFullYear() === year && d.getMonth() === month) swimMap[d.getDate()] = s;
  });

  const days = [];
  for (let i = 0; i < firstDay; i++) days.push(null);
  for (let d = 1; d <= daysInMonth; d++) days.push(d);

  return (
    <div className="glass rounded-2xl p-5">
      <h3 className="text-sm font-extrabold text-slate-700 mb-4">{monthName}</h3>
      <div className="grid grid-cols-7 gap-1.5">
        {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
          <div key={i} className="text-center text-[10px] font-bold text-slate-300 uppercase tracking-wider pb-1">{d}</div>
        ))}
        {days.map((day, i) => {
          const swim = day ? swimMap[day] : null;
          const dateStr = day ? `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}` : null;
          const isToday = day && dateStr === new Date().toISOString().split('T')[0];
          return (
            <div
              key={i}
              onClick={() => day && !swim && onAddSwim(dateStr)}
              className={`relative min-h-[52px] p-1.5 rounded-xl text-xs cursor-pointer transition-all duration-200 ${
                !day ? '' :
                swim ? 'bg-gradient-to-br from-swim-50 to-sky-50 border border-swim-200/60 hover:shadow-md' :
                'bg-white/40 hover:bg-white/70 border border-transparent'
              } ${isToday ? 'ring-2 ring-swim-400 ring-offset-1' : ''}`}
            >
              {day && (
                <>
                  <span className={`text-[11px] font-semibold ${swim ? 'text-swim-600' : 'text-slate-400'}`}>{day}</span>
                  {swim && (
                    <div className="mt-0.5">
                      <div className="text-swim-600 font-bold text-[10px]">{swim.duration}m</div>
                      {swim.distance > 0 && <div className="text-slate-400 text-[9px]">{swim.distance}m</div>}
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
