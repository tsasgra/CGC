import { Router } from 'express';
import { internalController } from '../controllers/internalController.js';
import { requireCronSecret, requireInternalApiKey } from '../middlewares/internalAuth.js';
import { validateBody } from '../middlewares/validateBody.js';
import { aiCallbackSchema, cronStudyRemindersSchema } from '../models/schemas.js';

const router = Router();

router.post('/ai-callback', requireInternalApiKey, validateBody(aiCallbackSchema), internalController.aiCallback);
router.post('/cron/overdue-daily', requireCronSecret, internalController.cronOverdueDaily);
router.post('/cron/study-reminders', requireCronSecret, validateBody(cronStudyRemindersSchema), internalController.cronStudyReminders);

export default router;
