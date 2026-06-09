import { Activity, CalendarDays, Flame, ShieldCheck } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import ProductivityPieChart from '../components/charts/ProductivityPieChart.jsx';
import WebsiteUsageChart from '../components/charts/WebsiteUsageChart.jsx';
import WeeklyBarChart from '../components/charts/WeeklyBarChart.jsx';
import StatCard from '../components/common/StatCard.jsx';
import DateRangeFilter from '../components/filters/DateRangeFilter.jsx';
import { analyticsService } from '../services/analyticsService.js';
import { formatDuration } from '../utils/formatters.js';

const defaultFilters = {
  range: 'week',
  startDate: '',
  endDate: ''
};

export default function Dashboard() {
  const [filters, setFilters] = useState(defaultFilters);
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  const effectiveFilters = useMemo(() => {
    if (filters.range !== 'custom') {
      return { range: filters.range };
    }
    return filters;
  }, [filters]);

  useEffect(() => {
    let ignore = false;

    const loadDashboard = async () => {
      setError('');
      setIsLoading(true);

      try {
        const response = await analyticsService.dashboard(effectiveFilters);
        if (!ignore) {
          setData(response);
        }
      } catch (requestError) {
        if (!ignore) {
          setError(requestError.response?.data?.message || 'Unable to load analytics.');
        }
      } finally {
        if (!ignore) {
          setIsLoading(false);
        }
      }
    };

    loadDashboard();
    return () => {
      ignore = true;
    };
  }, [effectiveFilters]);

  const summary = data?.summary || {};

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-normal text-slate-950 dark:text-white">Overview</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Website productivity analytics and weekly focus trends.</p>
        </div>
        <DateRangeFilter value={filters} onChange={setFilters} />
      </div>

      {error ? <p className="rounded-lg bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:bg-rose-950 dark:text-rose-200">{error}</p> : null}

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Productive hours" value={formatDuration(summary.totalProductiveSeconds)} detail="Deep work and learning" icon={ShieldCheck} tone="emerald" />
        <StatCard title="Unproductive hours" value={formatDuration(summary.totalUnproductiveSeconds)} detail="Distraction-heavy websites" icon={Activity} tone="rose" />
        <StatCard title="Productivity score" value={`${summary.productivityScore || 0}/100`} detail="Productive vs distracting time" icon={CalendarDays} tone="blue" />
        <StatCard title="Current streak" value={`${summary.streak || 0} days`} detail="30+ productive minutes per day" icon={Flame} tone="amber" />
      </div>

      {isLoading ? (
        <div className="panel p-6 text-sm text-slate-500 dark:text-slate-400">Loading dashboard...</div>
      ) : (
        <>
          <div className="grid gap-6 xl:grid-cols-[minmax(0,1.35fr)_minmax(360px,0.65fr)]">
            <section className="panel p-5">
              <div className="mb-5">
                <h2 className="text-lg font-semibold text-slate-950 dark:text-white">Weekly Productivity</h2>
                <p className="text-sm text-slate-500 dark:text-slate-400">Daily productive, unproductive, and neutral time.</p>
              </div>
              <WeeklyBarChart data={data?.weeklySummary || []} />
            </section>

            <section className="panel p-5">
              <div className="mb-5">
                <h2 className="text-lg font-semibold text-slate-950 dark:text-white">Time Mix</h2>
                <p className="text-sm text-slate-500 dark:text-slate-400">Tracked time by productivity type.</p>
              </div>
              <ProductivityPieChart summary={summary} />
            </section>
          </div>

          <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
            <section className="panel p-5">
              <div className="mb-5">
                <h2 className="text-lg font-semibold text-slate-950 dark:text-white">Top Websites</h2>
                <p className="text-sm text-slate-500 dark:text-slate-400">Highest usage domains in the selected range.</p>
              </div>
              <WebsiteUsageChart data={data?.charts?.websiteUsage || []} />
            </section>

            <section className="panel p-5">
              <h2 className="text-lg font-semibold text-slate-950 dark:text-white">Recommendations</h2>
              <div className="mt-4 space-y-3">
                {(data?.recommendations || []).map((recommendation) => (
                  <p key={recommendation} className="rounded-lg bg-slate-50 p-3 text-sm text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                    {recommendation}
                  </p>
                ))}
              </div>
            </section>
          </div>
        </>
      )}
    </div>
  );
}
