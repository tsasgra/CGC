import { Router } from 'express';
import { diagnosticController } from '../controllers/diagnosticController.js';
import { requireAuth } from '../middlewares/auth.js';
import { requireCourseOwner } from '../middlewares/owner.js';
import { validateBody } from '../middlewares/validateBody.js';
import {
  diagnosticStartSchema,
  diagnosticSubmitSchema,
  suggestKnownSchema
} from '../models/schemas.js';

const router = Router();

router.post('/:courseId/suggest-known', requireAuth, requireCourseOwner, validateBody(suggestKnownSchema), diagnosticController.suggestKnown);
router.post('/:courseId/start', requireAuth, requireCourseOwner, validateBody(diagnosticStartSchema), diagnosticController.start);
router.get('/:courseId', requireAuth, requireCourseOwner, diagnosticController.getLatest);
router.post('/:courseId/submit', requireAuth, requireCourseOwner, validateBody(diagnosticSubmitSchema), diagnosticController.submit);

export default router;
