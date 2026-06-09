import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import EmptyState from '../common/EmptyState.jsx';
import { secondsToHours } from '../../utils/formatters.js';

export default function WeeklyBarChart({ data = [] }) {
  const chartData = data.map((item) => ({
    label: item.label,
    Productive: secondsToHours(item.productiveSeconds),
    Unproductive: secondsToHours(item.unproductiveSeconds),
    Neutral: secondsToHours(item.neutralSeconds)
  }));

  if (!data.some((item) => item.totalSeconds > 0)) {
    return <EmptyState message="Tracked activity will appear here by day." />;
  }

  return (
    <div className="h-80 text-slate-500 dark:text-slate-400">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 8 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="currentColor" opacity={0.16} />
          <XAxis dataKey="label" tickLine={false} axisLine={false} />
          <YAxis tickLine={false} axisLine={false} unit="h" />
          <Tooltip formatter={(value) => [`${value}h`, '']} cursor={{ fill: 'rgba(37, 99, 235, 0.08)' }} />
          <Bar dataKey="Productive" fill="#2563eb" radius={[6, 6, 0, 0]} />
          <Bar dataKey="Unproductive" fill="#f43f5e" radius={[6, 6, 0, 0]} />
          <Bar dataKey="Neutral" fill="#14b8a6" radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
