import { Router } from 'express';
import { checkpointController } from '../controllers/checkpointController.js';
import { requireAuth } from '../middlewares/auth.js';
import { requireAttemptOwner, requireCheckpointOwner } from '../middlewares/owner.js';
import { validateBody } from '../middlewares/validateBody.js';
import {
  revisionRoadmapSchema,
  startCheckpointSchema,
  submitCheckpointSchema
} from '../models/schemas.js';

const router = Router();

router.post('/attempts/:attemptId/submit', requireAuth, requireAttemptOwner, validateBody(submitCheckpointSchema), checkpointController.submit);
router.get('/attempts/:attemptId', requireAuth, requireAttemptOwner, checkpointController.getAttempt);
router.post('/attempts/:attemptId/revision-roadmap', requireAuth, requireAttemptOwner, validateBody(revisionRoadmapSchema), checkpointController.revisionRoadmap);
router.post('/:checkpointId/start', requireAuth, requireCheckpointOwner, validateBody(startCheckpointSchema), checkpointController.start);

export default router;
