import { asyncHandler } from '../utils/asyncHandler.js';
import { getTrackingEntries, getTrackingStats, saveTrackingEntries } from '../services/trackingService.js';

export const saveTracking = asyncHandler(async (req, res) => {
  const result = await saveTrackingEntries(req.user._id, req.body.entries);

  res.status(201).json({
    success: true,
    message: 'Tracking data saved.',
    data: result
  });
});

export const getTracking = asyncHandler(async (req, res) => {
  const data = await getTrackingEntries(req.user._id, req.query);

  res.json({
    success: true,
    data
  });
});

export const getStats = asyncHandler(async (req, res) => {
  const data = await getTrackingStats(req.user._id, req.query);

  res.json({
    success: true,
    data
  });
});
