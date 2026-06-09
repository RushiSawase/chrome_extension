import clsx from 'clsx';
import { useEffect, useMemo, useState } from 'react';
import DateRangeFilter from '../components/filters/DateRangeFilter.jsx';
import { analyticsService } from '../services/analyticsService.js';
import { formatDuration } from '../utils/formatters.js';

const defaultFilters = {
  range: 'week',
  startDate: '',
  endDate: ''
};

const badgeStyles = {
  productive: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-200',
  unproductive: 'bg-rose-50 text-rose-700 dark:bg-rose-950 dark:text-rose-200',
  neutral: 'bg-teal-50 text-teal-700 dark:bg-teal-950 dark:text-teal-200'
};

export default function WebsiteBreakdown() {
  const [filters, setFilters] = useState(defaultFilters);
  const [rows, setRows] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const effectiveFilters = useMemo(() => (filters.range === 'custom' ? filters : { range: filters.range }), [filters]);

  useEffect(() => {
    let ignore = false;

    const loadRows = async () => {
      setIsLoading(true);
      setError('');
      try {
        const response = await analyticsService.dashboard(effectiveFilters);
        if (!ignore) {
          setRows(response.websiteBreakdown || []);
        }
      } catch (requestError) {
        if (!ignore) {
          setError(requestError.response?.data?.message || 'Unable to load website usage.');
        }
      } finally {
        if (!ignore) {
          setIsLoading(false);
        }
      }
    };

    loadRows();
    return () => {
      ignore = true;
    };
  }, [effectiveFilters]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-950 dark:text-white">Website Breakdown</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Domain-level totals, categories, productivity type, and usage share.</p>
        </div>
        <DateRangeFilter value={filters} onChange={setFilters} />
      </div>

      {error ? <p className="rounded-lg bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:bg-rose-950 dark:text-rose-200">{error}</p> : null}

      <section className="panel overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-sm dark:divide-slate-800">
            <thead className="bg-slate-50 text-left text-xs uppercase text-slate-500 dark:bg-slate-800/60 dark:text-slate-400">
              <tr>
                <th className="px-5 py-3 font-semibold">Domain</th>
                <th className="px-5 py-3 font-semibold">Total time</th>
                <th className="px-5 py-3 font-semibold">Category</th>
                <th className="px-5 py-3 font-semibold">Type</th>
                <th className="px-5 py-3 font-semibold">Usage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {isLoading ? (
                <tr>
                  <td colSpan="5" className="px-5 py-8 text-center text-slate-500 dark:text-slate-400">
                    Loading websites...
                  </td>
                </tr>
              ) : rows.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-5 py-8 text-center text-slate-500 dark:text-slate-400">
                    No website usage found for this range.
                  </td>
                </tr>
              ) : (
                rows.map((row) => (
                  <tr key={`${row.domain}-${row.productivityType}`} className="bg-white dark:bg-slate-900">
                    <td className="px-5 py-4 font-medium text-slate-950 dark:text-white">{row.domain}</td>
                    <td className="px-5 py-4 text-slate-600 dark:text-slate-300">{formatDuration(row.totalSeconds)}</td>
                    <td className="px-5 py-4 text-slate-600 dark:text-slate-300">{row.category}</td>
                    <td className="px-5 py-4">
                      <span className={clsx('rounded-full px-2.5 py-1 text-xs font-semibold capitalize', badgeStyles[row.productivityType])}>
                        {row.productivityType}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-slate-600 dark:text-slate-300">{row.usagePercentage}%</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
