import { userService } from '../services/userService.js';
import { asyncHandler } from '../utils/errorHandler.js';

export const userController = {
  getMe: asyncHandler(async (req, res) => {
    const data = await userService.getMe(req.userId);
    res.status(200).json(data);
  }),

  updateMe: asyncHandler(async (req, res) => {
    const data = await userService.updateMe(req.userId, req.body);
    res.status(200).json(data);
  }),

  uploadAvatar: asyncHandler(async (req, res) => {
    const data = await userService.uploadAvatar(req.userId, req.file);
    res.status(200).json(data);
  }),

  getStats: asyncHandler(async (req, res) => {
    const data = await userService.getStats(req.userId, {
      courseId: req.query.courseId
    });
    res.status(200).json(data);
  }),

  getAttempts: asyncHandler(async (req, res) => {
    const data = await userService.getAttempts(req.userId, {
      courseId: req.query.courseId,
      type: req.query.type,
      page: req.query.page ? Number(req.query.page) : 1,
      limit: req.query.limit ? Number(req.query.limit) : 20
    });
    res.status(200).json(data);
  }),

  updateNotifications: asyncHandler(async (req, res) => {
    const data = await userService.updateNotifications(req.userId, req.body);
    res.status(200).json(data);
  })
};
