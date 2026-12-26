import { Router } from 'express';
import { libraryController } from '../controllers/libraryController.js';
import { optionalAuth } from '../middlewares/auth.js';

const router = Router();

router.get('/courses', optionalAuth, libraryController.listCourses);
router.get('/courses/:baseCourseId', optionalAuth, libraryController.getCourseDetail);

export default router;
