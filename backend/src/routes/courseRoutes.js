import { Router } from 'express';
import { courseController } from '../controllers/courseController.js';
import { optionalAuth, requireAuth } from '../middlewares/auth.js';
import { requireCourseOwner } from '../middlewares/owner.js';
import { uploadCourseDocs } from '../middlewares/upload.js';
import { validateBody } from '../middlewares/validateBody.js';
import {
  buildSyllabusSchema,
  createCourseSchema,
  patchCourseSchema
} from '../models/schemas.js';

const router = Router();

// Static routes MUST be registered before /:courseId
router.get('/', requireAuth, courseController.listCourses);
router.get('/exam-schedule', requireAuth, courseController.getExamSchedule);
router.post('/demo', optionalAuth, courseController.createDemo);
router.post('/', requireAuth, validateBody(createCourseSchema), courseController.createCourse);

router.get('/:courseId', requireAuth, requireCourseOwner, courseController.getCourseDetail);
router.patch('/:courseId', requireAuth, requireCourseOwner, validateBody(patchCourseSchema), courseController.patchCourse);
router.delete('/:courseId', requireAuth, requireCourseOwner, courseController.deleteCourse);

router.post('/:courseId/documents', requireAuth, requireCourseOwner, uploadCourseDocs, courseController.uploadDocuments);
router.delete('/:courseId/documents/:docId', requireAuth, requireCourseOwner, courseController.deleteDocument);

router.post('/:courseId/syllabus/build', requireAuth, requireCourseOwner, validateBody(buildSyllabusSchema), courseController.buildSyllabus);
router.get('/:courseId/jobs/:jobId', requireAuth, requireCourseOwner, courseController.getJobStatus);

export default router;
