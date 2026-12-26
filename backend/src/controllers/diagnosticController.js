import { diagnosticService } from '../services/diagnosticService.js';
import { asyncHandler } from '../utils/errorHandler.js';

export const diagnosticController = {
  suggestKnown: asyncHandler(async (req, res) => {
    const data = await diagnosticService.suggestKnown(req.course, req.body);
    res.status(200).json(data);
  }),

  start: asyncHandler(async (req, res) => {
    const data = await diagnosticService.startDiagnostic(req.course, req.userId, req.body);
    res.status(200).json(data);
  }),

  getLatest: asyncHandler(async (req, res) => {
    const data = await diagnosticService.getLatestDiagnostic(req.course, req.userId);
    res.status(200).json(data);
  }),

  submit: asyncHandler(async (req, res) => {
    const data = await diagnosticService.submitDiagnostic(req.course, req.userId, req.body);
    res.status(200).json(data);
  })
};
