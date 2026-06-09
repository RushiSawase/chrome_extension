import { BarChart3 } from 'lucide-react';

export default function EmptyState({ title = 'No data yet', message = 'Start tracking to populate this view.' }) {
  return (
    <div className="flex min-h-[220px] flex-col items-center justify-center rounded-lg border border-dashed border-slate-200 p-6 text-center dark:border-slate-700">
      <BarChart3 className="h-8 w-8 text-slate-400" />
      <p className="mt-3 text-sm font-semibold text-slate-800 dark:text-slate-100">{title}</p>
      <p className="mt-1 max-w-sm text-sm text-slate-500 dark:text-slate-400">{message}</p>
    </div>
  );
}
