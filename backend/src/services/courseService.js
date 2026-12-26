import crypto from 'node:crypto';
import { PDFDocument } from 'pdf-lib';
import { db } from '../libs/db.js';
import { aiClient } from '../libs/aiClient.js';
import { jobQueue } from '../libs/queue.js';
import { env } from '../config/env.js';
import { AppError } from '../utils/errorHandler.js';
import { detectDocumentType } from '../middlewares/upload.js';
import { uploadedSyllabusJsonSchema } from '../models/schemas.js';
import { daysUntilExam, isFutureDateTime, parseExamDateTime, todayStr } from '../utils/dateUtils.js';
import { recalculateCourseSchedule } from './roadmapScheduler.js';

function formatCourse(course, progressPercent = 0) {
  return {
    id: course.id,
    baseCourseId: course.base_course_id || null,
    title: course.title,
    symbol: course.symbol || '∫',
    accentColor: course.accent_color || '#2563EB',
    mode: course.mode,
    examDateTime: course.exam_datetime,
    daysUntilExam: daysUntilExam(course.exam_datetime),
    dailyStudyMinutes: Number(course.daily_study_minutes || 45),
    hiddenTopicIds: course.hidden_topic_ids || [],
    isDemo: Boolean(course.is_demo),
    progressPercent,
    status: course.status,
    createdAt: course.created_at
  };
}

function normalizeUploadedSyllabusJson(parsed) {
  return {
    chapters: parsed.chapters.map((ch, chIdx) => {
      const chCode = String(ch.code ?? chIdx + 1);
      const chId = ch.id || `json-ch-${chIdx + 1}`;
      let totalEstimatedMinutes = 0;
      const topics = ch.topics.map((t, tIdx) => {
        const mins = Number(t.estimatedMinutes || 35);
        totalEstimatedMinutes += mins;
        const tCode = String(t.code ?? `${chCode}.${tIdx + 1}`);
        return {
          id: t.id || `json-topic-${chIdx + 1}-${tIdx + 1}`,
          code: tCode,
          title: t.title,
          estimatedMinutes: mins,
          prerequisites: t.prerequisites || [],
          sourcePages: t.sourcePages || [],
          isExamFocus: Boolean(t.isExamFocus),
          sourceRefs: []
        };
      });
      return {
        id: chId,
        code: chCode,
        title: ch.title,
        order: ch.order || chIdx + 1,
        totalEstimatedMinutes,
        topics
      };
    })
  };
}

export const courseService = {
  async listUserCourses(userId, { status } = {}) {
    if (status && !['draft', 'active', 'completed'].includes(status)) {
      throw new AppError(400, 'Tham số status không hợp lệ (draft | active | completed)');
    }
    const where = { user_id: userId };
    if (status) where.status = status;

    const courses = await db.findMany('courses', where, { orderBy: 'created_at', ascending: false });
    const result = [];
    for (const c of courses) {
      const topics = await db.findMany('roadmap_topics', { course_id: c.id });
      const visible = topics.filter((t) => !t.is_hidden);
      const done = visible.filter((t) => t.status === 'completed').length;
      const progressPercent = visible.length ? Math.round((done / visible.length) * 100) : 0;
      result.push({
        id: c.id,
        title: c.title,
        symbol: c.symbol,
        accentColor: c.accent_color,
        examDateTime: c.exam_datetime,
        daysUntilExam: daysUntilExam(c.exam_datetime),
        progressPercent,
        status: c.status
      });
    }
    return { courses: result };
  },

  async getExamSchedule(userId) {
    const today = todayStr();
    const courses = await db.findMany('courses', { user_id: userId }, { orderBy: 'exam_datetime', ascending: true });
    const exams = courses
      .filter((c) => c.exam_datetime)
      .map((c) => ({
        courseId: c.id,
        title: c.title,
        symbol: c.symbol,
        accentColor: c.accent_color,
        examDateTime: c.exam_datetime,
        daysUntilExam: daysUntilExam(c.exam_datetime, today)
      }));
    return { exams };
  },

  async createCourse(userId, { mode, baseCourseId, title, examDateTime, dailyStudyMinutes = 45 }) {
    const parsedExamIso = parseExamDateTime(examDateTime);
    if (!parsedExamIso || !isFutureDateTime(parsedExamIso)) {
      throw new AppError(400, 'Ngày giờ thi không hợp lệ hoặc phải lớn hơn thời điểm hiện tại', null, 'INVALID_EXAM_DATE');
    }

    let baseCourse = null;
    if (mode === 'shared_only' || mode === 'shared_plus_private') {
      if (!baseCourseId) {
        throw new AppError(400, 'Thiếu baseCourseId khi sử dụng môn học mẫu', null, 'MISSING_BASE_COURSE_ID');
      }
      baseCourse = await db.findOne('base_courses', { id: baseCourseId });
      if (!baseCourse) {
        throw new AppError(404, 'Không tìm thấy môn học mẫu (baseCourseId)', null, 'BASE_COURSE_NOT_FOUND');
      }
    }

    const syllabusTree = baseCourse ? structuredClone(baseCourse.base_syllabus_tree) : null;
    const syllabusReady = Boolean(syllabusTree && syllabusTree.chapters?.length);

    const course = await db.insert('courses', {
      user_id: userId,
      base_course_id: baseCourse?.id || null,
      title: title.trim(),
      symbol: baseCourse?.symbol || '∑',
      accent_color: baseCourse?.accent_color || '#2563EB',
      mode,
      exam_datetime: parsedExamIso,
      daily_study_minutes: dailyStudyMinutes,
      syllabus_tree: syllabusTree,
      hidden_topic_ids: [],
      strategy: 'normal',
      is_demo: false,
      status: 'draft'
    });

    return {
      course: formatCourse(course, 0),
      syllabusReady,
      ...(syllabusReady ? { syllabusTree } : {})
    };
  },

  async getCourseDetail(course) {
    const docs = await db.findMany('course_documents', { course_id: course.id }, { orderBy: 'created_at', ascending: false });
    const jobs = await db.findMany('background_jobs', { course_id: course.id }, { orderBy: 'created_at', ascending: false, limit: 1 });
    const latestJob = jobs[0] || null;

    return {
      course: formatCourse(course),
      documents: docs.map((d) => ({
        id: d.id,
        fileName: d.file_name,
        fileType: d.file_type,
        fileRole: d.file_role,
        pageCount: d.page_count,
        status: d.status,
        createdAt: d.created_at
      })),
      syllabusTree: course.syllabus_tree || null,
      ...(latestJob
        ? {
            latestJob: {
              jobId: latestJob.id,
              type: latestJob.type,
              status: latestJob.status,
              progress: latestJob.progress,
              result: latestJob.result,
              errorMessage: latestJob.error_message
            }
          }
        : {})
    };
  },

  async patchCourse(course, userId, body) {
    const patch = {};
    if (body.title !== undefined) patch.title = body.title.trim();
    if (body.examDateTime !== undefined) {
      const parsedExamIso = parseExamDateTime(body.examDateTime);
      if (!parsedExamIso || !isFutureDateTime(parsedExamIso)) {
        throw new AppError(400, 'Ngày giờ thi phải lớn hơn thời điểm hiện tại');
      }
      patch.exam_datetime = parsedExamIso;
    }
    if (body.dailyStudyMinutes !== undefined) {
      patch.daily_study_minutes = body.dailyStudyMinutes;
    }
    if (body.hiddenTopicIds !== undefined) {
      patch.hidden_topic_ids = body.hiddenTopicIds;
    }

    const updated = await db.updateOne('courses', { id: course.id }, patch);

    if (body.hiddenTopicIds !== undefined) {
      const hiddenSet = new Set(body.hiddenTopicIds);
      const topics = await db.findMany('roadmap_topics', { course_id: course.id });
      for (const t of topics) {
        const shouldHide = hiddenSet.has(t.id) || hiddenSet.has(t.syllabus_topic_key);
        if (Boolean(t.is_hidden) !== shouldHide) {
          await db.updateOne('roadmap_topics', { id: t.id }, { is_hidden: shouldHide });
        }
      }
    }

    let capacityWarning;
    if (updated.status === 'active') {
      const { capacityCheck } = await recalculateCourseSchedule(updated, userId, {
        preferCourseDailyMinutes: body.dailyStudyMinutes !== undefined
      });
      if (!capacityCheck.isSufficient) {
        capacityWarning = {
          shortfallMinutes: capacityCheck.shortfallMinutes,
          suggestions: capacityCheck.suggestions
        };
      }
    }

    return {
      course: formatCourse(updated),
      ...(capacityWarning ? { capacityWarning } : {})
    };
  },

  async deleteCourse(course, userId) {
    const docs = await db.findMany('course_documents', { course_id: course.id });
    if (docs.length > 0) {
      await db.storageDelete({
        bucket: 'private-docs',
        storagePaths: docs.map((d) => d.storage_path)
      });
    }
    // Clean up private vectors on AI service (never impacts shared vectors)
    try {
      await aiClient.deleteDocumentVectors({ userId, courseId: course.id });
    } catch {
      // Proceed with DB deletion even if AI service vector store is offline
    }
    await db.remove('courses', { id: course.id });
    return { deleted: true };
  },

  async uploadDocuments(course, userId, files, rawRoles) {
    if (!files || files.length === 0) {
      throw new AppError(400, 'Vui lòng chọn ít nhất một tệp tài liệu để tải lên');
    }

    const existingCount = await db.count('course_documents', { course_id: course.id });
    if (existingCount + files.length > env.maxDocsPerCourse) {
      throw new AppError(429, `Mỗi khóa học chỉ hỗ trợ tối đa ${env.maxDocsPerCourse} tài liệu`, null, 'MAX_DOCS_EXCEEDED');
    }

    let roles = [];
    if (Array.isArray(rawRoles)) roles = rawRoles;
    else if (typeof rawRoles === 'string' && rawRoles.trim()) {
      try {
        const parsed = JSON.parse(rawRoles);
        roles = Array.isArray(parsed) ? parsed : [rawRoles];
      } catch {
        roles = rawRoles.split(',').map((s) => s.trim());
      }
    }

    const validRoles = new Set(['supplementary', 'exam_outline', 'syllabus_json', 'auto']);
    const results = [];

    for (let i = 0; i < files.length; i += 1) {
      const file = files[i];
      const fileType = detectDocumentType(file);
      if (!fileType) {
        throw new AppError(400, `Định dạng tệp "${file.originalname}" không được hỗ trợ`);
      }

      let fileRole = roles[i] || (fileType === 'json' ? 'syllabus_json' : 'auto');
      if (!validRoles.has(fileRole)) fileRole = 'auto';

      let pageCount = 1;
      let parsedSyllabusJson = null;

      if (fileType === 'pdf') {
        try {
          const pdfDoc = await PDFDocument.load(file.buffer, { ignoreEncryption: true });
          pageCount = pdfDoc.getPageCount();
          if (pageCount > env.maxDocPages) {
            throw new AppError(400, `Tệp PDF "${file.originalname}" có ${pageCount} trang, vượt giới hạn ${env.maxDocPages} trang`);
          }
        } catch (err) {
          if (err instanceof AppError) throw err;
          throw new AppError(400, `Tệp PDF "${file.originalname}" không hợp lệ hoặc bị hỏng`);
        }
      } else if (fileType === 'json') {
        let jsonData;
        try {
          jsonData = JSON.parse(file.buffer.toString('utf8'));
        } catch {
          throw new AppError(400, `Tệp JSON "${file.originalname}" sai cú pháp JSON`);
        }
        const validated = uploadedSyllabusJsonSchema.safeParse(jsonData);
        if (!validated.success) {
          throw new AppError(
            400,
            `Tệp JSON "${file.originalname}" sai cấu trúc đề cương (cần mảng chapters -> topics)`,
            { details: validated.error.errors },
            'INVALID_SYLLABUS_JSON'
          );
        }
        parsedSyllabusJson = normalizeUploadedSyllabusJson(validated.data);
        fileRole = 'syllabus_json';
        pageCount = parsedSyllabusJson.chapters.length;
      }

      const safeFileName = `${crypto.randomUUID()}-${file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
      const storagePath = `${userId}/${course.id}/${safeFileName}`;
      const uploadBuffer = parsedSyllabusJson
        ? Buffer.from(JSON.stringify(parsedSyllabusJson, null, 2), 'utf8')
        : file.buffer;
      const uploaded = await db.storageUpload({
        bucket: 'private-docs',
        storagePath,
        buffer: uploadBuffer,
        contentType: file.mimetype || 'application/octet-stream'
      });

      const doc = await db.insert('course_documents', {
        course_id: course.id,
        user_id: userId,
        file_name: file.originalname,
        mime_type: file.mimetype || 'application/octet-stream',
        file_type: fileType,
        file_role: fileRole,
        storage_path: uploaded.storagePath,
        file_url: uploaded.publicUrl,
        file_size_bytes: file.size || file.buffer.length,
        page_count: pageCount,
        status: 'processing',
        parsed_metadata: parsedSyllabusJson ? { parsedSyllabusJson } : {}
      });

      const job = await jobQueue.createJob({
        userId,
        courseId: course.id,
        documentId: doc.id,
        type: 'doc_ingest'
      });

      await jobQueue.dispatchDocumentIngest({
        job,
        doc,
        fileUrl: uploaded.publicUrl,
        parsedSyllabusJson
      });

      const latestDoc = await db.findOne('course_documents', { id: doc.id });
      results.push({
        id: latestDoc.id,
        fileName: latestDoc.file_name,
        fileType: latestDoc.file_type,
        fileRole: latestDoc.file_role,
        status: latestDoc.status,
        jobId: job.id
      });
    }

    // Upgrade mode if user added private docs to a shared_only course
    if (course.mode === 'shared_only') {
      await db.updateOne('courses', { id: course.id }, { mode: 'shared_plus_private' });
    }

    return { documents: results };
  },

  async deleteDocument(course, userId, docId) {
    const doc = await db.findOne('course_documents', { id: docId, course_id: course.id });
    if (!doc) {
      throw new AppError(404, 'Không tìm thấy tài liệu', null, 'DOCUMENT_NOT_FOUND');
    }

    await db.storageDelete({ bucket: 'private-docs', storagePaths: [doc.storage_path] });
    try {
      await aiClient.deleteDocumentVectors({ userId, courseId: course.id, documentId: doc.id });
    } catch {
      // Allow deletion even when AI Service is unreachable
    }
    await db.remove('course_documents', { id: doc.id });
    return { deleted: true };
  },

  async buildSyllabus(course, userId, { documentIds } = {}) {
    const allDocs = await db.findMany('course_documents', { course_id: course.id });
    let readyDocs = allDocs.filter((d) => d.status === 'ready');
    if (documentIds && documentIds.length > 0) {
      const idSet = new Set(documentIds);
      readyDocs = readyDocs.filter((d) => idSet.has(d.id));
    }

    if (readyDocs.length === 0) {
      throw new AppError(400, 'Chưa có tài liệu cá nhân nào hoàn tất xử lý (ready) để hợp nhất', null, 'NO_READY_DOCUMENTS');
    }

    const activeJobs = await db.findMany('background_jobs', {
      course_id: course.id,
      type: { in: ['syllabus_merge', 'syllabus_build'] },
      status: { in: ['queued', 'processing'] }
    });
    if (activeJobs.length > 0) {
      throw new AppError(409, 'Đang có tiến trình AI Merger chạy song song cho khóa học này', { jobId: activeJobs[0].id }, 'SYLLABUS_BUILD_IN_PROGRESS');
    }

    const jobType = course.mode === 'private_only' ? 'syllabus_build' : 'syllabus_merge';
    const job = await jobQueue.createJob({
      userId,
      courseId: course.id,
      type: jobType
    });

    await jobQueue.dispatchSyllabusBuild({ job, course, documents: readyDocs });
    return { jobId: job.id, status: 'queued' };
  },

  async getJobStatus(course, jobId) {
    const job = await db.findOne('background_jobs', { id: jobId, course_id: course.id });
    if (!job) {
      throw new AppError(404, 'Không tìm thấy tiến trình xử lý (jobId)', null, 'JOB_NOT_FOUND');
    }
    return {
      jobId: job.id,
      type: job.type,
      status: job.status,
      progress: Number(job.progress || 0),
      ...(job.result ? { result: job.result } : {}),
      ...(job.error_message ? { errorMessage: job.error_message } : {})
    };
  }
};
