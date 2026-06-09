import clsx from 'clsx';

const ranges = [
  { label: 'Today', value: 'today' },
  { label: 'Week', value: 'week' },
  { label: 'Month', value: 'month' },
  { label: 'Custom', value: 'custom' }
];

export default function DateRangeFilter({ value, onChange }) {
  const updateRange = (range) => {
    onChange({
      ...value,
      range
    });
  };

  return (
    <div className="flex flex-col gap-3 rounded-lg border border-slate-200 bg-white p-2 dark:border-slate-800 dark:bg-slate-900 md:flex-row md:items-center">
      <div className="grid grid-cols-4 gap-1">
        {ranges.map((range) => (
          <button
            key={range.value}
            type="button"
            onClick={() => updateRange(range.value)}
            className={clsx(
              'rounded-md px-3 py-2 text-sm font-medium transition',
              value.range === range.value
                ? 'bg-blue-600 text-white'
                : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
            )}
          >
            {range.label}
          </button>
        ))}
      </div>

      {value.range === 'custom' ? (
        <div className="grid gap-2 sm:grid-cols-2">
          <input
            type="date"
            className="input"
            value={value.startDate || ''}
            onChange={(event) => onChange({ ...value, startDate: event.target.value })}
          />
          <input
            type="date"
            className="input"
            value={value.endDate || ''}
            onChange={(event) => onChange({ ...value, endDate: event.target.value })}
          />
        </div>
      ) : null}
    </div>
  );
}
