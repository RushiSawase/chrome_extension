import { Download, RefreshCw } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { analyticsService } from '../services/analyticsService.js';
import { downloadBlob, formatDate, formatDuration } from '../utils/formatters.js';

export default function Reports() {
  const [report, setReport] = useState(null);
  const [weekStart, setWeekStart] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isDownloading, setIsDownloading] = useState(false);

  const loadReport = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const response = await analyticsService.weeklyReport(weekStart ? { weekStart } : {});
      setReport(response);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to load weekly report.');
    } finally {
      setIsLoading(false);
    }
  }, [weekStart]);

  useEffect(() => {
    loadReport();
  }, [loadReport]);

  const downloadReport = async () => {
    setIsDownloading(true);
    setError('');
    try {
      const blob = await analyticsService.downloadWeeklyReport(weekStart ? { weekStart } : {});
      const filename = `productivity-report-${new Date(report.weekStart).toISOString().slice(0, 10)}.pdf`;
      downloadBlob(blob, filename);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to download PDF.');
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-950 dark:text-white">Weekly Report</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Generate a shareable productivity snapshot with recommendations.</p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <input type="date" className="input" value={weekStart} onChange={(event) => setWeekStart(event.target.value)} />
          <button type="button" className="button-secondary" onClick={loadReport}>
            <RefreshCw className="h-4 w-4" />
            Refresh
          </button>
          <button type="button" className="button-primary" onClick={downloadReport} disabled={!report || isDownloading}>
            <Download className="h-4 w-4" />
            {isDownloading ? 'Preparing...' : 'PDF'}
          </button>
        </div>
      </div>

      {error ? <p className="rounded-lg bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:bg-rose-950 dark:text-rose-200">{error}</p> : null}

      {isLoading ? (
        <section className="panel p-6 text-sm text-slate-500 dark:text-slate-400">Generating report...</section>
      ) : report ? (
        <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
          <section className="panel p-6">
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
              {formatDate(report.weekStart)} - {formatDate(report.weekEnd)}
            </p>
            <h2 className="mt-2 text-3xl font-semibold text-slate-950 dark:text-white">{report.productivityScore}/100</h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Weekly productivity score</p>

            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              <div className="rounded-lg bg-emerald-50 p-4 dark:bg-emerald-950">
                <p className="text-sm text-emerald-700 dark:text-emerald-200">Productive</p>
                <p className="mt-1 text-xl font-semibold text-emerald-900 dark:text-emerald-100">{formatDuration(report.totalProductiveSeconds)}</p>
              </div>
              <div className="rounded-lg bg-rose-50 p-4 dark:bg-rose-950">
                <p className="text-sm text-rose-700 dark:text-rose-200">Unproductive</p>
                <p className="mt-1 text-xl font-semibold text-rose-900 dark:text-rose-100">{formatDuration(report.totalUnproductiveSeconds)}</p>
              </div>
              <div className="rounded-lg bg-teal-50 p-4 dark:bg-teal-950">
                <p className="text-sm text-teal-700 dark:text-teal-200">Neutral</p>
                <p className="mt-1 text-xl font-semibold text-teal-900 dark:text-teal-100">{formatDuration(report.totalNeutralSeconds)}</p>
              </div>
            </div>

            <div className="mt-6 grid gap-6 lg:grid-cols-2">
              <SiteList title="Top productive sites" sites={report.topProductiveSites} />
              <SiteList title="Top distracting sites" sites={report.topDistractingSites} />
            </div>
          </section>

          <section className="panel p-6">
            <h2 className="text-lg font-semibold text-slate-950 dark:text-white">Recommendations</h2>
            <div className="mt-4 space-y-3">
              {report.recommendations.map((item) => (
                <p key={item} className="rounded-lg bg-slate-50 p-3 text-sm text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  {item}
                </p>
              ))}
            </div>
          </section>
        </div>
      ) : null}
    </div>
  );
}

function SiteList({ title, sites = [] }) {
  return (
    <div>
      <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200">{title}</h3>
      <div className="mt-3 space-y-2">
        {sites.length === 0 ? (
          <p className="text-sm text-slate-500 dark:text-slate-400">No sites recorded.</p>
        ) : (
          sites.map((site) => (
            <div key={`${title}-${site.domain}`} className="flex items-center justify-between rounded-lg border border-slate-100 p-3 dark:border-slate-800">
              <span className="text-sm font-medium text-slate-800 dark:text-slate-100">{site.domain}</span>
              <span className="text-sm text-slate-500 dark:text-slate-400">{formatDuration(site.totalSeconds)}</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
