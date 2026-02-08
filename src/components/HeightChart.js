'use client';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function HeightChart({ data }) {
  const chartData = data.map(d => ({
    ...d,
    label: new Date(d.date).toLocaleDateString('en-US', { month: 'short', year: '2-digit' }),
    feet: `${Math.floor(d.height / 12)}'${(d.height % 12).toFixed(1)}"`,
  }));

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5">
      <h3 className="text-lg font-semibold text-slate-800 mb-4">📏 Growth Curve</h3>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={chartData} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis dataKey="label" tick={{ fontSize: 12 }} stroke="#94a3b8" />
          <YAxis
            domain={['dataMin - 1', 'dataMax + 1']}
            tickFormatter={v => `${Math.floor(v / 12)}'${Math.round(v % 12)}"`}
            tick={{ fontSize: 12 }}
            stroke="#94a3b8"
          />
          <Tooltip
            formatter={(value) => [`${Math.floor(value / 12)}'${(value % 12).toFixed(1)}" (${value}")`, 'Height']}
            contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0' }}
          />
          <Line
            type="monotone"
            dataKey="height"
            stroke="#8b5cf6"
            strokeWidth={2.5}
            dot={{ r: 5, fill: '#8b5cf6' }}
            activeDot={{ r: 7 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
