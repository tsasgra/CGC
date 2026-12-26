import { Router } from 'express';
import { roadmapController } from '../controllers/roadmapController.js';
import { requireAuth } from '../middlewares/auth.js';
import { requireCourseOwner } from '../middlewares/owner.js';
import { validateBody } from '../middlewares/validateBody.js';
import { topicQaRateLimiter } from '../middlewares/rateLimit.js';
import { generateRoadmapSchema, topicAskSchema } from '../models/schemas.js';

const router = Router();

router.post('/:courseId/generate', requireAuth, requireCourseOwner, validateBody(generateRoadmapSchema), roadmapController.generate);
router.get('/:courseId', requireAuth, requireCourseOwner, roadmapController.getRoadmap);
router.get('/:courseId/topics/:topicId', requireAuth, requireCourseOwner, roadmapController.getTopicDetail);
router.patch('/:courseId/topics/:topicId/restore', requireAuth, requireCourseOwner, roadmapController.restoreTopic);
router.post('/:courseId/topics/:topicId/ask', requireAuth, requireCourseOwner, topicQaRateLimiter, validateBody(topicAskSchema), roadmapController.askTopicQA);

export default router;
