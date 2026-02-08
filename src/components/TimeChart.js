'use client';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ReferenceLine } from 'recharts';
import { parseTime, formatTime } from '@/lib/timeUtils';

export default function TimeChart({ meets, event, standards }) {
  const eventMeets = meets
    .filter(m => m.event === event)
    .sort((a, b) => a.date.localeCompare(b.date))
    .map(m => ({
      ...m,
      seconds: parseTime(m.time),
      label: new Date(m.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    }));

  if (eventMeets.length === 0) return null;

  const eventStandards = standards?.[event] || {};
  const minTime = Math.min(...eventMeets.map(m => m.seconds));
  const maxTime = Math.max(...eventMeets.map(m => m.seconds));
  const standardTimes = Object.values(eventStandards).map(parseTime).filter(t => t < Infinity);
  const yMin = Math.floor(Math.min(minTime, ...standardTimes) - 2);
  const yMax = Math.ceil(maxTime + 2);

  const STANDARD_COLORS = { '3A': '#22c55e', '4A': '#3b82f6', 'Sectionals': '#f59e0b' };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5">
      <h3 className="text-lg font-semibold text-slate-800 mb-4">📈 {event} — Time Progression</h3>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={eventMeets} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis dataKey="label" tick={{ fontSize: 12 }} stroke="#94a3b8" />
          <YAxis
            domain={[yMin, yMax]}
            tickFormatter={v => formatTime(v)}
            tick={{ fontSize: 12 }}
            stroke="#94a3b8"
            reversed
          />
          <Tooltip
            formatter={(value) => [formatTime(value), 'Time']}
            labelFormatter={(label) => `Date: ${label}`}
            contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0' }}
          />
          <Legend />
          <Line
            type="monotone"
            dataKey="seconds"
            stroke="#0ea5e9"
            strokeWidth={2.5}
            dot={{ r: 5, fill: '#0ea5e9' }}
            activeDot={{ r: 7 }}
            name="Time"
          />
          {Object.entries(eventStandards).map(([level, time]) => (
            <ReferenceLine
              key={level}
              y={parseTime(time)}
              stroke={STANDARD_COLORS[level]}
              strokeDasharray="5 5"
              strokeWidth={1.5}
              label={{ value: level, position: 'right', fill: STANDARD_COLORS[level], fontSize: 11 }}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export function PersonalBestChart({ meets, standards }) {
  const events = [...new Set(meets.map(m => m.event))];
  const pbData = events.map(event => {
    const eventMeets = meets.filter(m => m.event === event);
    const best = eventMeets.reduce((min, m) =>
      parseTime(m.time) < parseTime(min.time) ? m : min
    , eventMeets[0]);
    return { event, time: best.time, seconds: parseTime(best.time), date: best.date };
  });

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5">
      <h3 className="text-lg font-semibold text-slate-800 mb-4">🏆 Personal Bests</h3>
      <div className="space-y-3">
        {pbData.map(pb => {
          const std = standards?.[pb.event];
          let highestQual = null;
          if (std) {
            for (const level of ['Sectionals', '4A', '3A']) {
              if (std[level] && pb.seconds <= parseTime(std[level])) {
                highestQual = level;
                break;
              }
            }
          }
          return (
            <div key={pb.event} className="flex items-center justify-between py-2 px-3 rounded-lg bg-slate-50">
              <div>
                <span className="font-medium text-slate-800">{pb.event}</span>
                <span className="text-xs text-slate-400 ml-2">{pb.date}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-mono font-bold text-swim-700">{pb.time}</span>
                {highestQual && (
                  <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${
                    highestQual === 'Sectionals' ? 'bg-amber-100 text-amber-800' :
                    highestQual === '4A' ? 'bg-blue-100 text-blue-800' :
                    'bg-green-100 text-green-800'
                  }`}>
                    {highestQual}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
