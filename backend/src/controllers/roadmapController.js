import { roadmapService } from '../services/roadmapService.js';
import { asyncHandler } from '../utils/errorHandler.js';

export const roadmapController = {
  generate: asyncHandler(async (req, res) => {
    const data = await roadmapService.generateRoadmap(req.course, req.userId, req.body);
    res.status(200).json(data);
  }),

  getRoadmap: asyncHandler(async (req, res) => {
    const data = await roadmapService.getRoadmap(req.course, req.userId, {
      view: req.query.view || 'chapter',
      weekStart: req.query.weekStart
    });
    res.status(200).json(data);
  }),

  getTopicDetail: asyncHandler(async (req, res) => {
    const data = await roadmapService.getTopicDetail(req.course, req.params.topicId, req.userId);
    res.status(200).json(data);
  }),

  restoreTopic: asyncHandler(async (req, res) => {
    const data = await roadmapService.restoreTopic(req.course, req.params.topicId, req.userId);
    res.status(200).json(data);
  }),

  askTopicQA: asyncHandler(async (req, res) => {
    const data = await roadmapService.askTopicQA(req.course, req.params.topicId, req.userId, req.body);
    res.status(200).json(data);
  })
};
