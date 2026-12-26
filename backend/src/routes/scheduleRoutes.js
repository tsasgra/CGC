import { Router } from 'express';
import { scheduleController } from '../controllers/scheduleController.js';
import { requireAuth } from '../middlewares/auth.js';
import { validateBody } from '../middlewares/validateBody.js';
import { updateWeeklyScheduleSchema, upsertDailyOverrideSchema } from '../models/schemas.js';

const router = Router();

router.get('/', requireAuth, scheduleController.getSchedule);
router.put('/weekly', requireAuth, validateBody(updateWeeklyScheduleSchema), scheduleController.updateWeekly);
router.put('/overrides/:date', requireAuth, validateBody(upsertDailyOverrideSchema), scheduleController.upsertDailyOverride);
router.delete('/overrides/:date', requireAuth, scheduleController.deleteDailyOverride);

export default router;
