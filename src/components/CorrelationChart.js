'use client';
import { ComposedChart, Bar, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

export default function CorrelationChart({ swims, weights }) {
  // Aggregate swims by week and align with weight data
  const weeklySwims = {};
  swims.forEach(s => {
    const dt = new Date(s.date);
    const weekStart = new Date(dt);
    weekStart.setDate(dt.getDate() - dt.getDay());
    const key = weekStart.toISOString().split('T')[0];
    if (!weeklySwims[key]) weeklySwims[key] = { weekStart: key, totalMinutes: 0, sessions: 0 };
    weeklySwims[key].totalMinutes += s.duration;
    weeklySwims[key].sessions++;
  });

  // Match weight entries to nearest week
  const combined = Object.values(weeklySwims).map(week => {
    const weekDate = new Date(week.weekStart);
    const nearestWeight = weights.reduce((nearest, w) => {
      const diff = Math.abs(new Date(w.date) - weekDate);
      return diff < Math.abs(new Date(nearest.date) - weekDate) ? w : nearest;
    }, weights[0]);
    return {
      week: new Date(week.weekStart).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      minutes: week.totalMinutes,
      weight: nearestWeight?.weight || null,
    };
  }).slice(-20);

  // Calculate correlation insight
  const insight = calculateCorrelation(combined);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5">
      <h3 className="text-lg font-semibold text-slate-800 mb-2">📊 Training vs Weight Correlation</h3>
      {insight && (
        <p className="text-sm text-slate-500 mb-4 bg-slate-50 rounded-lg p-3">
          💡 {insight}
        </p>
      )}
      <ResponsiveContainer width="100%" height={350}>
        <ComposedChart data={combined} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis dataKey="week" tick={{ fontSize: 10 }} stroke="#94a3b8" />
          <YAxis yAxisId="left" tick={{ fontSize: 12 }} stroke="#0ea5e9" label={{ value: 'Minutes', angle: -90, position: 'insideLeft', style: { fontSize: 11, fill: '#0ea5e9' } }} />
          <YAxis yAxisId="right" orientation="right" domain={['dataMin - 2', 'dataMax + 2']} tick={{ fontSize: 12 }} stroke="#f43f5e" label={{ value: 'Weight (lbs)', angle: 90, position: 'insideRight', style: { fontSize: 11, fill: '#f43f5e' } }} />
          <Tooltip contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0' }} />
          <Legend />
          <Bar yAxisId="left" dataKey="minutes" fill="#0ea5e9" radius={[4, 4, 0, 0]} name="Training (min)" opacity={0.7} />
          <Line yAxisId="right" type="monotone" dataKey="weight" stroke="#f43f5e" strokeWidth={2.5} dot={{ r: 3 }} name="Weight (lbs)" />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}

function calculateCorrelation(data) {
  const valid = data.filter(d => d.minutes && d.weight);
  if (valid.length < 4) return null;

  const avgMin = valid.reduce((s, d) => s + d.minutes, 0) / valid.length;
  const avgWt = valid.reduce((s, d) => s + d.weight, 0) / valid.length;

  let num = 0, denA = 0, denB = 0;
  valid.forEach(d => {
    const dM = d.minutes - avgMin;
    const dW = d.weight - avgWt;
    num += dM * dW;
    denA += dM * dM;
    denB += dW * dW;
  });

  const r = denA && denB ? num / Math.sqrt(denA * denB) : 0;

  if (r < -0.3) return 'Higher weekly training volume appears correlated with weight reduction. Keep up the great work! 🎯';
  if (r > 0.3) return 'Weight tends to increase with more training — this could reflect muscle gain or other factors.';
  return 'No strong correlation detected between training volume and weight at this time.';
}
