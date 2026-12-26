import { roadmapService } from '../services/roadmapService.js';
import { asyncHandler } from '../utils/errorHandler.js';

export const dashboardController = {
  getDashboard: asyncHandler(async (req, res) => {
    const data = await roadmapService.getDashboard(req.userId, req.query.date);
    res.status(200).json(data);
  })
};
