import { internalService } from '../services/internalService.js';
import { asyncHandler } from '../utils/errorHandler.js';

export const internalController = {
  aiCallback: asyncHandler(async (req, res) => {
    const data = await internalService.handleAiCallback(req.body);
    res.status(200).json(data);
  }),

  cronOverdueDaily: asyncHandler(async (_req, res) => {
    const data = await internalService.runOverdueDailyCron();
    res.status(200).json(data);
  }),

  cronStudyReminders: asyncHandler(async (req, res) => {
    const data = await internalService.runStudyRemindersCron(req.body);
    res.status(200).json(data);
  })
};
