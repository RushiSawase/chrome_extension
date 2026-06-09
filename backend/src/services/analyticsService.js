import { WebsiteUsage } from '../models/WebsiteUsage.js';
import { addDays, buildDaySeries, resolveDateRange, startOfDay, toDateKey } from '../utils/dateRange.js';

const PRODUCTIVE_STREAK_SECONDS = 30 * 60;

const secondsFor = (summary, type) => summary[type] || 0;

const calculateProductivityScore = ({ productive = 0, unproductive = 0 }) => {
  const decisiveSeconds = productive + unproductive;
  if (decisiveSeconds === 0) {
    return 0;
  }

  return Math.round((productive / decisiveSeconds) * 100);
};

const summarizeByDomain = (records) => {
  const totalTrackedSeconds = records.reduce((total, record) => total + record.totalTimeSpent, 0);
  const domainMap = new Map();

  records.forEach((record) => {
    const existing = domainMap.get(record.domain) || {
      domain: record.domain,
      category: record.category,
      productivityType: record.productivityType,
      totalSeconds: 0
    };
    existing.totalSeconds += record.totalTimeSpent;
    domainMap.set(record.domain, existing);
  });

  return [...domainMap.values()]
    .map((record) => ({
      ...record,
      usagePercentage: totalTrackedSeconds ? Number(((record.totalSeconds / totalTrackedSeconds) * 100).toFixed(1)) : 0
    }))
    .sort((a, b) => b.totalSeconds - a.totalSeconds);
};

const summarizeByCategory = (records) => {
  const categoryMap = new Map();

  records.forEach((record) => {
    const current = categoryMap.get(record.category) || 0;
    categoryMap.set(record.category, current + record.totalTimeSpent);
  });

  return [...categoryMap.entries()]
    .map(([category, totalSeconds]) => ({
      category,
      totalSeconds
    }))
    .sort((a, b) => b.totalSeconds - a.totalSeconds);
};

const summarizeByDay = (records, startDate, endDate) => {
  const days = buildDaySeries(startDate, endDate);
  const dayMap = new Map(days.map((day) => [day.date, day]));

  records.forEach((record) => {
    const key = toDateKey(record.date);
    const day = dayMap.get(key);
    if (!day) {
      return;
    }

    if (record.productivityType === 'productive') {
      day.productiveSeconds += record.totalTimeSpent;
    } else if (record.productivityType === 'unproductive') {
      day.unproductiveSeconds += record.totalTimeSpent;
    } else {
      day.neutralSeconds += record.totalTimeSpent;
    }

    day.totalSeconds += record.totalTimeSpent;
  });

  return [...dayMap.values()];
};

const calculateStreak = async (userId) => {
  const since = addDays(startOfDay(new Date()), -90);
  const rows = await WebsiteUsage.aggregate([
    {
      $match: {
        user: userId,
        productivityType: 'productive',
        date: { $gte: since }
      }
    },
    {
      $group: {
        _id: '$date',
        productiveSeconds: { $sum: '$totalTimeSpent' }
      }
    },
    { $sort: { _id: -1 } }
  ]);

  const productiveDays = new Set(
    rows.filter((row) => row.productiveSeconds >= PRODUCTIVE_STREAK_SECONDS).map((row) => toDateKey(row._id))
  );

  let streak = 0;
  for (let cursor = startOfDay(new Date()); streak < 90; cursor = addDays(cursor, -1)) {
    if (!productiveDays.has(toDateKey(cursor))) {
      break;
    }
    streak += 1;
  }

  return streak;
};

const buildRecommendations = ({ summary, websiteBreakdown }) => {
  const recommendations = [];
  const topDistracting = websiteBreakdown.find((site) => site.productivityType === 'unproductive');

  if (summary.productivityScore >= 80) {
    recommendations.push('Maintain your current focus blocks and keep productive work early in the day.');
  }

  if (summary.totalUnproductiveSeconds > summary.totalProductiveSeconds) {
    recommendations.push('Schedule distraction-heavy websites into a fixed break window instead of leaving them open between work sessions.');
  }

  if (topDistracting) {
    recommendations.push(`Your largest distraction this period is ${topDistracting.domain}. Consider setting a daily limit for it.`);
  }

  if (summary.totalTrackedSeconds === 0) {
    recommendations.push('Start the Chrome extension and keep the browser focused to build your first productivity baseline.');
  }

  if (recommendations.length < 2) {
    recommendations.push('Review the website breakdown weekly and reclassify any domain that does not match your workflow.');
  }

  return recommendations;
};

export const getDashboardAnalytics = async (userId, query = {}) => {
  const { range, startDate, endDate } = resolveDateRange(query);
  const records = await WebsiteUsage.find({
    user: userId,
    date: {
      $gte: startDate,
      $lte: endDate
    }
  }).lean();

  const totals = records.reduce(
    (acc, record) => {
      acc[record.productivityType] += record.totalTimeSpent;
      acc.total += record.totalTimeSpent;
      return acc;
    },
    {
      productive: 0,
      unproductive: 0,
      neutral: 0,
      total: 0
    }
  );

  const websiteBreakdown = summarizeByDomain(records);
  const productivityScore = calculateProductivityScore(totals);
  const streak = await calculateStreak(userId);
  const dailyBreakdown = summarizeByDay(records, startDate, endDate);
  const categoryDistribution = summarizeByCategory(records);

  const summary = {
    totalProductiveSeconds: secondsFor(totals, 'productive'),
    totalUnproductiveSeconds: secondsFor(totals, 'unproductive'),
    totalNeutralSeconds: secondsFor(totals, 'neutral'),
    totalTrackedSeconds: totals.total,
    productivityScore,
    streak,
    activeDays: dailyBreakdown.filter((day) => day.totalSeconds > 0).length
  };

  return {
    range: {
      type: range,
      startDate,
      endDate
    },
    summary,
    weeklySummary: dailyBreakdown,
    charts: {
      productivityByDay: dailyBreakdown,
      categoryDistribution,
      websiteUsage: websiteBreakdown.slice(0, 10)
    },
    websiteBreakdown,
    recommendations: buildRecommendations({ summary, websiteBreakdown })
  };
};
