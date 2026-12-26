import { Router } from 'express';
import { authController } from '../controllers/authController.js';
import { optionalAuth } from '../middlewares/auth.js';
import { validateBody } from '../middlewares/validateBody.js';
import { forgotPasswordRateLimiter, loginRateLimiter } from '../middlewares/rateLimit.js';
import {
  forgotPasswordSchema,
  googleAuthSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema
} from '../models/schemas.js';

const router = Router();

router.post('/register', validateBody(registerSchema), authController.register);
router.post('/login', loginRateLimiter, validateBody(loginSchema), authController.login);
router.post('/logout', optionalAuth, authController.logout);
router.post('/refresh', authController.refresh);
router.post('/forgot-password', forgotPasswordRateLimiter, validateBody(forgotPasswordSchema), authController.forgotPassword);
router.post('/reset-password', validateBody(resetPasswordSchema), authController.resetPassword);
router.post('/google', validateBody(googleAuthSchema), authController.googleAuth);

export default router;
