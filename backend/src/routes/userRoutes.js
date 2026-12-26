import { Router } from 'express';
import { userController } from '../controllers/userController.js';
import { requireAuth } from '../middlewares/auth.js';
import { uploadAvatar } from '../middlewares/upload.js';
import { validateBody } from '../middlewares/validateBody.js';
import { notificationSettingsSchema, updateProfileSchema } from '../models/schemas.js';

const router = Router();

router.get('/me', requireAuth, userController.getMe);
router.patch('/me', requireAuth, validateBody(updateProfileSchema), userController.updateMe);
router.post('/me/avatar', requireAuth, uploadAvatar, userController.uploadAvatar);
router.get('/me/stats', requireAuth, userController.getStats);
router.get('/me/attempts', requireAuth, userController.getAttempts);
router.patch('/me/notifications', requireAuth, validateBody(notificationSettingsSchema), userController.updateNotifications);

export default router;
