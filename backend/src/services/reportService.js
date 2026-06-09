import PDFDocument from 'pdfkit';
import { WeeklyReport } from '../models/WeeklyReport.js';
import { env } from '../config/env.js';
import { formatDuration } from '../utils/formatters.js';
import { resolveWeekRange } from '../utils/dateRange.js';
import { getDashboardAnalytics } from './analyticsService.js';

const topSites = (sites, productivityType) =>
  sites
    .filter((site) => site.productivityType === productivityType)
    .sort((a, b) => b.totalSeconds - a.totalSeconds)
    .slice(0, 5);

export const buildWeeklyReport = async (userId, query = {}) => {
  const { startDate, endDate } = resolveWeekRange(query.weekStart);
  const analytics = await getDashboardAnalytics(userId, {
    range: 'custom',
    startDate,
    endDate
  });

  const report = await WeeklyReport.findOneAndUpdate(
    {
      user: userId,
      weekStart: startDate
    },
    {
      user: userId,
      weekStart: startDate,
      weekEnd: endDate,
      totalProductiveSeconds: analytics.summary.totalProductiveSeconds,
      totalUnproductiveSeconds: analytics.summary.totalUnproductiveSeconds,
      totalNeutralSeconds: analytics.summary.totalNeutralSeconds,
      productivityScore: analytics.summary.productivityScore,
      topProductiveSites: topSites(analytics.websiteBreakdown, 'productive'),
      topDistractingSites: topSites(analytics.websiteBreakdown, 'unproductive'),
      recommendations: analytics.recommendations,
      generatedAt: new Date()
    },
    {
      upsert: true,
      new: true,
      runValidators: true
    }
  ).lean();

  return {
    ...report,
    analytics
  };
};

const writeSiteList = (doc, title, sites) => {
  doc.moveDown(0.8).fontSize(14).fillColor('#0f172a').text(title);

  if (sites.length === 0) {
    doc.fontSize(10).fillColor('#64748b').text('No websites recorded for this category.');
    return;
  }

  sites.forEach((site, index) => {
    doc
      .fontSize(10)
      .fillColor('#334155')
      .text(`${index + 1}. ${site.domain} - ${formatDuration(site.totalSeconds)} (${site.usagePercentage}%)`);
  });
};

export const renderWeeklyReportPdf = (report) =>
  new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 48, size: 'A4' });
    const chunks = [];

    doc.on('data', (chunk) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    doc.fontSize(22).fillColor('#0f172a').text('Weekly Productivity Report', { align: 'center' });
    doc.moveDown(0.4).fontSize(10).fillColor('#64748b').text(`Timezone: ${env.reportTimezone}`, { align: 'center' });
    doc
      .moveDown()
      .fontSize(11)
      .fillColor('#334155')
      .text(`Week: ${new Date(report.weekStart).toDateString()} - ${new Date(report.weekEnd).toDateString()}`);

    doc.moveDown().fontSize(14).fillColor('#0f172a').text('Summary');
    doc.fontSize(11).fillColor('#334155').text(`Productive time: ${formatDuration(report.totalProductiveSeconds)}`);
    doc.text(`Unproductive time: ${formatDuration(report.totalUnproductiveSeconds)}`);
    doc.text(`Neutral time: ${formatDuration(report.totalNeutralSeconds)}`);
    doc.text(`Productivity score: ${report.productivityScore}/100`);

    writeSiteList(doc, 'Top Productive Sites', report.topProductiveSites);
    writeSiteList(doc, 'Top Distracting Sites', report.topDistractingSites);

    doc.moveDown(0.8).fontSize(14).fillColor('#0f172a').text('Recommendations');
    report.recommendations.forEach((recommendation) => {
      doc.fontSize(10).fillColor('#334155').text(`- ${recommendation}`);
    });

    doc.moveDown(1.2).fontSize(9).fillColor('#94a3b8').text(`Generated at ${new Date(report.generatedAt).toISOString()}`);
    doc.end();
  });
