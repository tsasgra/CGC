import { quizService } from '../services/quizService.js';
import { asyncHandler } from '../utils/errorHandler.js';

export const quizController = {
  start: asyncHandler(async (req, res) => {
    const data = await quizService.startMicroQuiz(req.course, req.topic, req.userId, req.body);
    res.status(200).json(data);
  }),

  saveDraftAnswers: asyncHandler(async (req, res) => {
    const data = await quizService.saveDraftAnswers(req.attempt, req.body);
    res.status(200).json(data);
  }),

  submit: asyncHandler(async (req, res) => {
    const data = await quizService.submitMicroQuiz(req.attempt, req.userId, req.body);
    res.status(200).json(data);
  }),

  getAttempt: asyncHandler(async (req, res) => {
    const data = await quizService.getAttemptReview(req.attempt);
    res.status(200).json(data);
  })
};
