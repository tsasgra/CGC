import { Router } from 'express';
import { onboardingController } from '../controllers/onboardingController.js';
import { requireAuth } from '../middlewares/auth.js';
import { validateBody } from '../middlewares/validateBody.js';
import { onboardingCreateSchema, onboardingPatchSchema } from '../models/schemas.js';

const router = Router();

router.get('/', requireAuth, onboardingController.getOnboarding);
router.post('/', requireAuth, validateBody(onboardingCreateSchema), onboardingController.createOnboarding);
router.patch('/', requireAuth, validateBody(onboardingPatchSchema), onboardingController.patchOnboarding);

export default router;
