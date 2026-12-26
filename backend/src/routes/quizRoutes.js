import { Router } from 'express';
import { quizController } from '../controllers/quizController.js';
import { requireAuth } from '../middlewares/auth.js';
import { requireAttemptOwner, requireTopicOwner } from '../middlewares/owner.js';
import { validateBody } from '../middlewares/validateBody.js';
import {
  saveQuizDraftSchema,
  startQuizSchema,
  submitQuizSchema
} from '../models/schemas.js';

const router = Router();

router.post('/topics/:topicId/start', requireAuth, requireTopicOwner, validateBody(startQuizSchema), quizController.start);
router.patch('/attempts/:attemptId/answers', requireAuth, requireAttemptOwner, validateBody(saveQuizDraftSchema), quizController.saveDraftAnswers);
router.post('/attempts/:attemptId/submit', requireAuth, requireAttemptOwner, validateBody(submitQuizSchema), quizController.submit);
router.get('/attempts/:attemptId', requireAuth, requireAttemptOwner, quizController.getAttempt);

export default router;
