import { asyncHandler } from '../utils/asyncHandler.js';

export const profile = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    user: req.user.toSafeObject()
  });
});
