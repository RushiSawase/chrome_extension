import { WebsiteUsage } from '../models/WebsiteUsage.js';
import { AppError } from '../utils/AppError.js';
import { resolveDateRange, startOfDay } from '../utils/dateRange.js';
import { classifyWebsite, normalizeDomain } from './categoryService.js';

const MAX_SESSION_SECONDS = 24 * 60 * 60;

const buildTrackingFilter = (userId, query = {}) => {
  const { startDate, endDate, range } = resolveDateRange(query);
  const filter = {
    user: userId,
    date: {
      $gte: startDate,
      $lte: endDate
    }
  };

  if (query.domain) {
    filter.domain = normalizeDomain(query.domain);
  }

  if (query.productivityType) {
    filter.productivityType = query.productivityType;
  }

  return {
    filter,
    range,
    startDate,
    endDate
  };
};

export const saveTrackingEntries = async (userId, entries) => {
  if (!Array.isArray(entries) || entries.length === 0) {
    throw new AppError('At least one tracking entry is required.', 400);
  }

  const writes = entries.map((entry) => {
    const startedAt = new Date(entry.startedAt);
    const endedAt = new Date(entry.endedAt);
    const calculatedDuration = Math.max(1, Math.round((endedAt.getTime() - startedAt.getTime()) / 1000));
    const duration = Math.min(Math.round(entry.duration || calculatedDuration), MAX_SESSION_SECONDS);
    const classification = classifyWebsite(entry.url || entry.domain);
    const domain = normalizeDomain(entry.domain || classification.domain);

    if (!domain) {
      throw new AppError('A valid domain or URL is required for every tracking entry.', 422);
    }

    const category = entry.category || classification.category;
    const productivityType = entry.productivityType || classification.productivityType;

    return WebsiteUsage.findOneAndUpdate(
      {
        user: userId,
        domain,
        date: startOfDay(startedAt)
      },
      {
        $setOnInsert: {
          user: userId,
          domain,
          date: startOfDay(startedAt)
        },
        $set: {
          category,
          productivityType
        },
        $inc: {
          totalTimeSpent: duration
        },
        $push: {
          sessions: {
            sessionId: entry.sessionId,
            startedAt,
            endedAt,
            duration,
            url: entry.url,
            title: entry.title,
            source: entry.source || 'extension'
          }
        }
      },
      {
        upsert: true,
        new: true,
        runValidators: true
      }
    );
  });

  const savedEntries = await Promise.all(writes);

  return {
    savedCount: savedEntries.length,
    domains: savedEntries.map((entry) => entry.domain)
  };
};

export const getTrackingEntries = async (userId, query) => {
  const { filter, range, startDate, endDate } = buildTrackingFilter(userId, query);
  const records = await WebsiteUsage.find(filter).sort({ date: -1, totalTimeSpent: -1 }).lean();

  return {
    range,
    startDate,
    endDate,
    records
  };
};

export const getTrackingStats = async (userId, query) => {
  const { filter, range, startDate, endDate } = buildTrackingFilter(userId, query);
  const totals = await WebsiteUsage.aggregate([
    { $match: filter },
    {
      $group: {
        _id: '$productivityType',
        totalSeconds: { $sum: '$totalTimeSpent' },
        domains: { $addToSet: '$domain' },
        sessions: { $sum: { $size: '$sessions' } }
      }
    },
    {
      $project: {
        _id: 0,
        productivityType: '$_id',
        totalSeconds: 1,
        domainCount: { $size: '$domains' },
        sessions: 1
      }
    }
  ]);

  const byDomain = await WebsiteUsage.aggregate([
    { $match: filter },
    {
      $group: {
        _id: '$domain',
        totalSeconds: { $sum: '$totalTimeSpent' },
        category: { $first: '$category' },
        productivityType: { $first: '$productivityType' }
      }
    },
    { $sort: { totalSeconds: -1 } },
    { $limit: 20 },
    {
      $project: {
        _id: 0,
        domain: '$_id',
        category: 1,
        productivityType: 1,
        totalSeconds: 1
      }
    }
  ]);

  return {
    range,
    startDate,
    endDate,
    totals,
    byDomain
  };
};
