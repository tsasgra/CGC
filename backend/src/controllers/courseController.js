import { courseService } from '../services/courseService.js';
import { demoService } from '../services/demoService.js';
import { setRefreshCookie } from '../utils/tokenUtils.js';
import { asyncHandler } from '../utils/errorHandler.js';

export const courseController = {
  listCourses: asyncHandler(async (req, res) => {
    const data = await courseService.listUserCourses(req.userId, {
      status: req.query.status
    });
    res.status(200).json(data);
  }),

  getExamSchedule: asyncHandler(async (req, res) => {
    const data = await courseService.getExamSchedule(req.userId);
    res.status(200).json(data);
  }),

  createDemo: asyncHandler(async (req, res) => {
    const data = await demoService.createDemoCourse(
      {
        userId: req.userId || null,
        baseCourseId: req.body?.baseCourseId
      },
      {
        userAgent: req.headers['user-agent'],
        ip: req.ip
      }
    );
    if (data.refreshToken) {
      setRefreshCookie(res, data.refreshToken);
    }
    res.status(201).json({
      course: data.course,
      roadmap: data.roadmap,
      ...(data.demoSessionToken ? { demoSessionToken: data.demoSessionToken } : {})
    });
  }),

  createCourse: asyncHandler(async (req, res) => {
    const data = await courseService.createCourse(req.userId, req.body);
    res.status(201).json(data);
  }),

  getCourseDetail: asyncHandler(async (req, res) => {
    const data = await courseService.getCourseDetail(req.course);
    res.status(200).json(data);
  }),

  patchCourse: asyncHandler(async (req, res) => {
    const data = await courseService.patchCourse(req.course, req.userId, req.body);
    res.status(200).json(data);
  }),

  deleteCourse: asyncHandler(async (req, res) => {
    const data = await courseService.deleteCourse(req.course, req.userId);
    res.status(200).json(data);
  }),

  uploadDocuments: asyncHandler(async (req, res) => {
    const data = await courseService.uploadDocuments(
      req.course,
      req.userId,
      req.uploadedFiles,
      req.body?.fileRoles
    );
    res.status(201).json(data);
  }),

  deleteDocument: asyncHandler(async (req, res) => {
    const data = await courseService.deleteDocument(req.course, req.userId, req.params.docId);
    res.status(200).json(data);
  }),

  buildSyllabus: asyncHandler(async (req, res) => {
    const data = await courseService.buildSyllabus(req.course, req.userId, req.body);
    res.status(202).json(data);
  }),

  getJobStatus: asyncHandler(async (req, res) => {
    const data = await courseService.getJobStatus(req.course, req.params.jobId);
    res.status(200).json(data);
  })
};
