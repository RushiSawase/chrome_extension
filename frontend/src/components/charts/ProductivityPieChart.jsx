import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import EmptyState from '../common/EmptyState.jsx';
import { formatDuration } from '../../utils/formatters.js';

const colors = {
  Productive: '#2563eb',
  Unproductive: '#f43f5e',
  Neutral: '#14b8a6'
};

export default function ProductivityPieChart({ summary }) {
  const data = [
    { name: 'Productive', value: summary?.totalProductiveSeconds || 0 },
    { name: 'Unproductive', value: summary?.totalUnproductiveSeconds || 0 },
    { name: 'Neutral', value: summary?.totalNeutralSeconds || 0 }
  ].filter((item) => item.value > 0);

  if (data.length === 0) {
    return <EmptyState message="Your productivity mix will appear after the first sync." />;
  }

  return (
    <div className="grid gap-5 md:grid-cols-[1fr_160px]">
      <div className="h-72">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={data} dataKey="value" nameKey="name" innerRadius={72} outerRadius={110} paddingAngle={4}>
              {data.map((item) => (
                <Cell key={item.name} fill={colors[item.name]} />
              ))}
            </Pie>
            <Tooltip formatter={(value) => formatDuration(value)} />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <div className="flex flex-col justify-center gap-3">
        {data.map((item) => (
          <div key={item.name} className="flex items-center justify-between gap-3 text-sm">
            <span className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
              <span className="h-2.5 w-2.5 rounded-full" style={{ background: colors[item.name] }} />
              {item.name}
            </span>
            <span className="font-semibold text-slate-950 dark:text-white">{formatDuration(item.value)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
