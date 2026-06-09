import { getDashboardAnalytics } from '../services/analyticsService.js';
import { buildWeeklyReport, renderWeeklyReportPdf } from '../services/reportService.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const dashboard = asyncHandler(async (req, res) => {
  const data = await getDashboardAnalytics(req.user._id, req.query);

  res.json({
    success: true,
    data
  });
});

export const weeklyReport = asyncHandler(async (req, res) => {
  const report = await buildWeeklyReport(req.user._id, req.query);

  if (req.query.format === 'pdf') {
    const pdfBuffer = await renderWeeklyReportPdf(report);
    const weekStart = new Date(report.weekStart).toISOString().slice(0, 10);

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="productivity-report-${weekStart}.pdf"`);
    return res.send(pdfBuffer);
  }

  return res.json({
    success: true,
    data: report
  });
});
