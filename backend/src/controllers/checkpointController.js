import { checkpointService } from '../services/checkpointService.js';
import { asyncHandler } from '../utils/errorHandler.js';

export const checkpointController = {
  start: asyncHandler(async (req, res) => {
    const data = await checkpointService.startCheckpoint(req.course, req.checkpoint, req.userId, req.body);
    res.status(200).json(data);
  }),

  submit: asyncHandler(async (req, res) => {
    const data = await checkpointService.submitCheckpoint(req.attempt, req.userId, req.body);
    res.status(200).json(data);
  }),

  getAttempt: asyncHandler(async (req, res) => {
    const data = await checkpointService.getCheckpointAttempt(req.attempt);
    res.status(200).json(data);
  }),

  revisionRoadmap: asyncHandler(async (req, res) => {
    const data = await checkpointService.generateRevisionRoadmap(req.attempt, req.userId, req.body);
    res.status(200).json(data);
  })
};
