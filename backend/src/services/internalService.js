import { db } from '../libs/db.js';
import { AppError } from '../utils/errorHandler.js';
import { diffDays, toDateStr, todayStr } from '../utils/dateUtils.js';
import {
  ACTIVE_TOPIC_STATUSES,
  getEffectiveDayCapacity,
  getUserScheduleData
} from './roadmapScheduler.js';
import { mailService } from './mailService.js';

export const internalService = {
  async handleAiCallback({ jobId, jobType, status, payload, error }) {
    const job = await db.findOne('background_jobs', { id: jobId });
    if (!job) {
      throw new AppError(404, 'Không tìm thấy jobId tương ứng', null, 'JOB_NOT_FOUND');
    }

    await db.updateOne(
      'background_jobs',
      { id: job.id },
      {
        status,
        progress: 100,
        result: payload || null,
        error_message: error || null
      }
    );

    if (jobType === 'doc_ingest' && (job.document_id || payload?.documentId)) {
      const docId = job.document_id || payload.documentId;
      const docPatch = {
        status: status === 'completed' ? 'ready' : 'failed',
        error_message: error || null
      };
      if (payload?.detectedRole) docPatch.file_role = payload.detectedRole;
      if (payload?.pageCount) docPatch.page_count = payload.pageCount;
      if (payload?.parsedSyllabusJson) {
        docPatch.parsed_metadata = { parsedSyllabusJson: payload.parsedSyllabusJson };
      }
      await db.updateOne('course_documents', { id: docId }, docPatch);
    }

    if ((jobType === 'syllabus_merge' || jobType === 'syllabus_build') && status === 'completed') {
      const tree = payload?.mergedSyllabusTree || payload?.syllabusTree;
      if (tree) {
        await db.updateOne('courses', { id: job.course_id }, { syllabus_tree: tree });
      }
    }

    return { received: true };
  },

  async runOverdueDailyCron() {
    const today = todayStr();
    const users = await db.findMany('users');
    let scannedUsers = 0;
    let newlyFlaggedTopics = 0;
    let emailsSent = 0;

    for (const user of users) {
      if (user.is_guest) continue;
      scannedUsers += 1;

      const courses = await db.findMany('courses', { user_id: user.id, status: 'active' });
      const overdueItemsForEmail = [];

      for (const course of courses) {
        const topics = await db.findMany('roadmap_topics', { course_id: course.id });
        for (const t of topics) {
          const sched = toDateStr(t.scheduled_date);
          const isOverdueNow =
            !t.is_hidden &&
            ACTIVE_TOPIC_STATUSES.includes(t.status) &&
            Boolean(sched) &&
            sched < today;

          if (isOverdueNow) {
            if (!t.overdue) {
              await db.updateOne('roadmap_topics', { id: t.id }, { overdue: true });
              newlyFlaggedTopics += 1;
            }
            overdueItemsForEmail.push({
              courseTitle: course.title,
              topicCode: t.topic_code,
              topicTitle: t.title,
              daysOverdue: Math.max(1, diffDays(sched, today))
            });
          }
        }
      }

      const settings = user.notification_settings || {};
      if (settings.overdueEndOfDayAlert && overdueItemsForEmail.length > 0 && user.email) {
        await mailService.sendOverdueSummaryEmail({
          to: user.email,
          displayName: user.display_name,
          overdueItems: overdueItemsForEmail
        });
        emailsSent += 1;
      }
    }

    return { scannedUsers, newlyFlaggedTopics, emailsSent };
  },

  async runStudyRemindersCron({ timeSlot }) {
    const today = todayStr();
    const profiles = await db.findMany('onboarding_profiles', { preferred_time_slot: timeSlot });
    let matchedUsers = 0;
    let emailsSent = 0;

    for (const profile of profiles) {
      const user = await db.findOne('users', { id: profile.user_id });
      if (!user || user.is_guest) continue;
      const settings = user.notification_settings || {};
      if (!settings.dailyStudyReminder) continue;

      const sched = await getUserScheduleData(user.id);
      const availableMinutes = getEffectiveDayCapacity(
        today,
        sched.weeklyTemplate,
        sched.overridesMap,
        sched.defaultDailyMinutes,
        Boolean(sched.templateRow)
      );
      if (availableMinutes <= 0) continue;

      matchedUsers += 1;

      const courses = await db.findMany('courses', { user_id: user.id, status: 'active' });
      const tasks = [];
      for (const course of courses) {
        const topics = await db.findMany('roadmap_topics', { course_id: course.id });
        for (const t of topics) {
          if (!t.is_hidden && toDateStr(t.scheduled_date) === today && ACTIVE_TOPIC_STATUSES.includes(t.status)) {
            tasks.push({
              courseTitle: course.title,
              topicCode: t.topic_code,
              title: t.title,
              estimatedMinutes: Number(t.estimated_minutes || 30)
            });
          }
        }
      }

      if (user.email && tasks.length > 0) {
        await mailService.sendStudyReminderEmail({
          to: user.email,
          displayName: user.display_name,
          tasks,
          availableMinutes
        });
        emailsSent += 1;
      }
    }

    return { matchedUsers, emailsSent };
  }
};
