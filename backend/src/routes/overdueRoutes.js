import { Router } from 'express';
import { overdueController } from '../controllers/overdueController.js';
import { requireAuth } from '../middlewares/auth.js';
import { requireCourseOwner } from '../middlewares/owner.js';
import { validateBody } from '../middlewares/validateBody.js';
import {
  rescheduleDaySchema,
  rescheduleWeekSchema,
  skipOverdueSchema
} from '../models/schemas.js';

const router = Router();

router.get('/', requireAuth, overdueController.listOverdue);
router.post('/:courseId/reschedule-day', requireAuth, requireCourseOwner, validateBody(rescheduleDaySchema), overdueController.rescheduleDay);
router.post('/:courseId/reschedule-week', requireAuth, requireCourseOwner, validateBody(rescheduleWeekSchema), overdueController.rescheduleWeek);
router.post('/:courseId/skip', requireAuth, requireCourseOwner, validateBody(skipOverdueSchema), overdueController.skipTopics);

export default router;
