import { scheduleService } from '../services/scheduleService.js';
import { asyncHandler } from '../utils/errorHandler.js';

export const scheduleController = {
  getSchedule: asyncHandler(async (req, res) => {
    const data = await scheduleService.getSchedule(req.userId, {
      from: req.query.from,
      to: req.query.to
    });
    res.status(200).json(data);
  }),

  updateWeekly: asyncHandler(async (req, res) => {
    const data = await scheduleService.updateWeekly(req.userId, req.body);
    res.status(200).json(data);
  }),

  upsertDailyOverride: asyncHandler(async (req, res) => {
    const data = await scheduleService.upsertDailyOverride(req.userId, req.params.date, req.body);
    res.status(200).json(data);
  }),

  deleteDailyOverride: asyncHandler(async (req, res) => {
    const data = await scheduleService.deleteDailyOverride(req.userId, req.params.date);
    res.status(200).json(data);
  })
};
