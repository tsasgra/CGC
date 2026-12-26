import crypto from 'node:crypto';
import path from 'node:path';
import { db } from '../libs/db.js';
import { AppError } from '../utils/errorHandler.js';
import { sanitizeUser } from './authService.js';
import { ACTIVE_TOPIC_STATUSES } from './roadmapScheduler.js';

const VALID_ATTEMPT_TYPES = new Set([
  'diagnostic',
  'micro_quiz',
  'chapter_checkpoint',
  'final_checkpoint'
]);

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const userService = {
  async getMe(userId) {
    const user = await db.findOne('users', { id: userId });
    if (!user) {
      throw new AppError(404, 'Không tìm thấy tài khoản người dùng', null, 'USER_NOT_FOUND');
    }
    return sanitizeUser(user);
  },

  async updateMe(userId, body) {
    const existing = await db.findOne('users', { id: userId });
    if (!existing) {
      throw new AppError(404, 'Không tìm thấy tài khoản người dùng');
    }

    const patch = {};
    if (body.firstName !== undefined) patch.first_name = body.firstName;
    if (body.lastName !== undefined) patch.last_name = body.lastName;
    if (body.displayName !== undefined) {
      patch.display_name = body.displayName;
    } else if (body.firstName !== undefined || body.lastName !== undefined) {
      const f = body.firstName ?? existing.first_name;
      const l = body.lastName ?? existing.last_name;
      patch.display_name = `${f} ${l}`.trim();
    }
    if (body.school !== undefined) patch.school = body.school;
    if (body.major !== undefined) patch.major = body.major;

    const updated = await db.updateOne('users', { id: userId }, patch);
    return { user: sanitizeUser(updated) };
  },

  async uploadAvatar(userId, file) {
    if (!file) {
      throw new AppError(400, 'Vui lòng chọn tệp ảnh đại diện');
    }
    const ext = path.extname(file.originalname || '').toLowerCase() || '.png';
    const storagePath = `${userId}/avatar-${crypto.randomUUID()}${ext}`;
    const uploaded = await db.storageUpload({
      bucket: 'avatars',
      storagePath,
      buffer: file.buffer,
      contentType: file.mimetype
    });

    await db.updateOne('users', { id: userId }, { avatar_url: uploaded.publicUrl });
    return { avatarUrl: uploaded.publicUrl };
  },

  async getStats(userId, { courseId } = {}) {
    if (courseId && !UUID_RE.test(courseId)) {
      throw new AppError(400, 'courseId không đúng định dạng UUID');
    }

    const courses = courseId
      ? await db.findMany('courses', { id: courseId, user_id: userId })
      : await db.findMany('courses', { user_id: userId });

    let totalCompletedTopics = 0;
    let totalSkippedTopics = 0;
    let totalRemainingTopics = 0;
    const byCourse = [];

    const allAttempts = await db.findMany(
      'assessment_attempts',
      courseId ? { user_id: userId, course_id: courseId } : { user_id: userId },
      { orderBy: 'submitted_at', ascending: false }
    );
    const submittedAttempts = allAttempts.filter((a) => Boolean(a.submitted_at));

    for (const c of courses) {
      const topics = await db.findMany('roadmap_topics', { course_id: c.id });
      const visible = topics.filter((t) => !t.is_hidden);
      const completed = visible.filter((t) => t.status === 'completed').length;
      const skipped = visible.filter((t) => t.status === 'skipped').length;
      const remaining = visible.filter((t) => ACTIVE_TOPIC_STATUSES.includes(t.status)).length;

      totalCompletedTopics += completed;
      totalSkippedTopics += skipped;
      totalRemainingTopics += remaining;

      const latestFinal = submittedAttempts.find(
        (a) => a.course_id === c.id && a.type === 'final_checkpoint' && a.readiness_score !== null
      );

      byCourse.push({
        courseId: c.id,
        title: c.title,
        completionRate: visible.length ? Math.round((completed / visible.length) * 100) : 0,
        ...(latestFinal ? { readinessScore: Number(latestFinal.readiness_score) } : {})
      });
    }

    const microScores = submittedAttempts
      .filter((a) => a.type === 'micro_quiz' && a.score_percent !== null)
      .map((a) => Number(a.score_percent));
    const cpScores = submittedAttempts
      .filter((a) => (a.type === 'chapter_checkpoint' || a.type === 'final_checkpoint') && a.score_percent !== null)
      .map((a) => Number(a.score_percent));

    const avg = (arr) => (arr.length ? Math.round((arr.reduce((s, v) => s + v, 0) / arr.length) * 10) / 10 : 0);

    return {
      totalCompletedTopics,
      totalSkippedTopics,
      totalRemainingTopics,
      avgMicroQuizScore: avg(microScores),
      avgCheckpointScore: avg(cpScores),
      byCourse
    };
  },

  async getAttempts(userId, { courseId, type, page = 1, limit = 20 } = {}) {
    if (courseId && !UUID_RE.test(courseId)) {
      throw new AppError(400, 'courseId không đúng định dạng UUID');
    }
    if (type && !VALID_ATTEMPT_TYPES.has(type)) {
      throw new AppError(400, 'Loại bài làm (type) không hợp lệ');
    }
    const pageNum = Number(page);
    const limitNum = Number(limit);
    if (!Number.isInteger(pageNum) || pageNum < 1 || !Number.isInteger(limitNum) || limitNum < 1 || limitNum > 100) {
      throw new AppError(400, 'Tham số phân trang page/limit không hợp lệ');
    }

    const where = { user_id: userId };
    if (courseId) where.course_id = courseId;
    if (type) where.type = type;

    const all = await db.findMany('assessment_attempts', where, { orderBy: 'created_at', ascending: false });
    const submitted = all.filter((a) => Boolean(a.submitted_at));
    const total = submitted.length;
    const offset = (pageNum - 1) * limitNum;
    const paged = submitted.slice(offset, offset + limitNum);

    return {
      items: paged.map((a) => ({
        attemptId: a.id,
        type: a.type,
        courseId: a.course_id,
        title: a.title,
        scorePercent: a.score_percent !== null ? Number(a.score_percent) : 0,
        ...(a.readiness_score !== null && a.readiness_score !== undefined ? { readinessScore: Number(a.readiness_score) } : {}),
        ...(a.passed !== null && a.passed !== undefined ? { passed: Boolean(a.passed) } : {}),
        submittedAt: a.submitted_at
      })),
      pagination: {
        page: pageNum,
        limit: limitNum,
        total
      }
    };
  },

  async updateNotifications(userId, body) {
    const user = await db.findOne('users', { id: userId });
    if (!user) throw new AppError(404, 'Không tìm thấy người dùng');

    const current = user.notification_settings || {
      dailyStudyReminder: false,
      overdueEndOfDayAlert: false,
      timezone: 'Asia/Ho_Chi_Minh'
    };

    const next = {
      ...current,
      ...(body.dailyStudyReminder !== undefined ? { dailyStudyReminder: body.dailyStudyReminder } : {}),
      ...(body.overdueEndOfDayAlert !== undefined ? { overdueEndOfDayAlert: body.overdueEndOfDayAlert } : {}),
      ...(body.timezone !== undefined ? { timezone: body.timezone } : {})
    };

    await db.updateOne('users', { id: userId }, { notification_settings: next });
    return { notificationSettings: next };
  }
};
