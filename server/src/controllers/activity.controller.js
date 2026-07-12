import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/ApiResponse.js';
import * as activityService from '../services/activity.service.js';

/** GET /activity */
export const listRecent = asyncHandler(async (req, res) => {
  const items = await activityService.listRecent(req.user._id);
  sendSuccess(res, { message: 'Recent activity', data: { items } });
});

/** GET /activity/weekly */
export const weeklyCounts = asyncHandler(async (req, res) => {
  const days = await activityService.weeklyCounts(req.user._id);
  sendSuccess(res, { message: 'Weekly activity counts', data: { days } });
});
