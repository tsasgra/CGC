import { db } from '../libs/db.js';
import { AppError } from '../utils/errorHandler.js';
import { addDays, todayStr } from '../utils/dateUtils.js';
import { authService } from './authService.js';
import { materializeSyllabus, roadmapService } from './roadmapService.js';
import { recalculateCourseSchedule } from './roadmapScheduler.js';

export const demoService = {
  /**
   * Clones the sample base course (default: Giải tích 1, 3 chapters · 12 topics, 5/12 completed)
   * matching Screen 00 ("Bắt đầu học thử"), Screen 01 ("Thử với lộ trình mẫu") and Screen 03.
   */
  async createDemoCourse({ userId, baseCourseId }, meta = {}) {
    let demoSessionToken;
    let refreshToken;
    let activeUserId = userId;

    if (!activeUserId) {
      const guest = await authService.createGuestDemoUser(meta);
      activeUserId = guest.user.id;
      demoSessionToken = guest.accessToken;
      refreshToken = guest.refreshToken;
    }

    let baseCourse = null;
    if (baseCourseId) {
      baseCourse = await db.findOne('base_courses', { id: baseCourseId });
      if (!baseCourse) {
        throw new AppError(404, 'Không tìm thấy môn học mẫu', null, 'BASE_COURSE_NOT_FOUND');
      }
    } else {
      baseCourse = await db.findOne('base_courses', { code: 'GT1' });
      if (!baseCourse) {
        const allBase = await db.findMany('base_courses', {}, { limit: 1 });
        baseCourse = allBase[0];
      }
      if (!baseCourse) {
        throw new AppError(404, 'Chưa có dữ liệu môn học mẫu trong cơ sở dữ liệu', null, 'BASE_COURSE_NOT_FOUND');
      }
    }

    const today = todayStr();
    const examDate = addDays(today, 14);
    const examDateTime = `${examDate}T08:00:00.000Z`;

    const course = await db.insert('courses', {
      user_id: activeUserId,
      base_course_id: baseCourse.id,
      title: baseCourse.title,
      symbol: baseCourse.symbol,
      accent_color: baseCourse.accent_color,
      mode: 'shared_only',
      exam_datetime: examDateTime,
      daily_study_minutes: 45,
      syllabus_tree: baseCourse.base_syllabus_tree,
      hidden_topic_ids: [],
      strategy: 'normal',
      is_demo: true,
      status: 'active'
    });

    const topics = await materializeSyllabus(course);

    // Pre-populate 5/12 completed topics for Giải tích 1 (matching Screen 03: Ch1 4/4 + Topic 2.1)
    const preCompletedCount = Math.min(5, Math.max(1, Math.floor(topics.length * 0.42)));
    const nowIso = new Date().toISOString();

    for (let i = 0; i < topics.length; i += 1) {
      if (i < preCompletedCount) {
        const pastDay = addDays(today, -(preCompletedCount - i));
        await db.updateOne(
          'roadmap_topics',
          { id: topics[i].id },
          {
            status: 'completed',
            scheduled_date: pastDay,
            overdue: false,
            completed_at: nowIso
          }
        );
      }
    }

    // Schedule remaining topics starting today (puts Topic 2.2 on today as "Học tiếp ->")
    await recalculateCourseSchedule(course, activeUserId, {
      startDate: today,
      preferCourseDailyMinutes: true
    });

    const roadmap = await roadmapService.getRoadmap(course, activeUserId);
    return {
      course: {
        id: course.id,
        title: course.title,
        symbol: course.symbol,
        accentColor: course.accent_color,
        mode: course.mode,
        examDateTime: course.exam_datetime,
        dailyStudyMinutes: course.daily_study_minutes,
        isDemo: true,
        status: course.status
      },
      roadmap,
      ...(demoSessionToken ? { demoSessionToken, refreshToken } : {})
    };
  }
};
