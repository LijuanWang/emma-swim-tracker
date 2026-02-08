'use client';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';

export function WeeklyVolumeChart({ data }) {
  const weeklyData = aggregateByWeek(data);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5">
      <h3 className="text-lg font-semibold text-slate-800 mb-4">📊 Weekly Training Volume</h3>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={weeklyData} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis dataKey="week" tick={{ fontSize: 11 }} stroke="#94a3b8" />
          <YAxis tick={{ fontSize: 12 }} stroke="#94a3b8" label={{ value: 'Minutes', angle: -90, position: 'insideLeft', style: { fontSize: 12 } }} />
          <Tooltip contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0' }} />
          <Bar dataKey="totalMinutes" fill="#0ea5e9" radius={[4, 4, 0, 0]} name="Total Minutes" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function AttendanceChart({ data }) {
  const monthlyData = aggregateAttendanceByMonth(data);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5">
      <h3 className="text-lg font-semibold text-slate-800 mb-4">📅 Monthly Attendance Rate</h3>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={monthlyData} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis dataKey="month" tick={{ fontSize: 11 }} stroke="#94a3b8" />
          <YAxis domain={[0, 100]} tickFormatter={v => `${v}%`} tick={{ fontSize: 12 }} stroke="#94a3b8" />
          <Tooltip formatter={(v) => [`${v.toFixed(0)}%`, 'Attendance']} contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0' }} />
          <Line type="monotone" dataKey="rate" stroke="#10b981" strokeWidth={2.5} dot={{ r: 4, fill: '#10b981' }} name="Attendance %" />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

function aggregateByWeek(data) {
  const weeks = {};
  data.forEach(d => {
    if (!d.attended) return;
    const dt = new Date(d.date);
    const weekStart = new Date(dt);
    weekStart.setDate(dt.getDate() - dt.getDay());
    const key = weekStart.toISOString().split('T')[0];
    if (!weeks[key]) weeks[key] = { week: new Date(key).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }), totalMinutes: 0 };
    weeks[key].totalMinutes += d.duration || 0;
  });
  return Object.values(weeks).slice(-16);
}

function aggregateAttendanceByMonth(data) {
  const months = {};
  data.forEach(d => {
    const key = d.date.substring(0, 7);
    if (!months[key]) months[key] = { month: new Date(d.date + 'T00:00').toLocaleDateString('en-US', { month: 'short', year: '2-digit' }), planned: 0, attended: 0 };
    if (d.planned) months[key].planned++;
    if (d.attended) months[key].attended++;
  });
  return Object.values(months).map(m => ({
    ...m,
    rate: m.planned > 0 ? (m.attended / m.planned) * 100 : 0,
  }));
}
