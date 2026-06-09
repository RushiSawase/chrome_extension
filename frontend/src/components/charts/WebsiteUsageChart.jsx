import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import EmptyState from '../common/EmptyState.jsx';
import { formatDuration, secondsToHours } from '../../utils/formatters.js';

export default function WebsiteUsageChart({ data = [] }) {
  const chartData = data.slice(0, 8).map((item) => ({
    domain: item.domain,
    hours: secondsToHours(item.totalSeconds),
    seconds: item.totalSeconds
  }));

  if (chartData.length === 0) {
    return <EmptyState message="Top websites will appear after the extension syncs sessions." />;
  }

  return (
    <div className="h-80 text-slate-500 dark:text-slate-400">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={chartData} layout="vertical" margin={{ top: 8, right: 16, left: 20, bottom: 8 }}>
          <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="currentColor" opacity={0.16} />
          <XAxis type="number" tickLine={false} axisLine={false} unit="h" />
          <YAxis type="category" dataKey="domain" width={120} tickLine={false} axisLine={false} />
          <Tooltip formatter={(_value, _name, item) => formatDuration(item.payload.seconds)} />
          <Bar dataKey="hours" fill="#2563eb" radius={[0, 6, 6, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
