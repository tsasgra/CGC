import { overdueService } from '../services/overdueService.js';
import { asyncHandler } from '../utils/errorHandler.js';

export const overdueController = {
  listOverdue: asyncHandler(async (req, res) => {
    const data = await overdueService.listOverdue(req.userId, {
      courseId: req.query.courseId
    });
    res.status(200).json(data);
  }),

  rescheduleDay: asyncHandler(async (req, res) => {
    const data = await overdueService.rescheduleDay(req.course, req.userId, req.body);
    res.status(200).json(data);
  }),

  rescheduleWeek: asyncHandler(async (req, res) => {
    const data = await overdueService.rescheduleWeek(req.course, req.userId, req.body);
    res.status(200).json(data);
  }),

  skipTopics: asyncHandler(async (req, res) => {
    const data = await overdueService.skipTopics(req.course, req.body);
    res.status(200).json(data);
  })
};
