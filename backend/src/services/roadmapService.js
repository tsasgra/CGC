import { db } from '../libs/db.js';
import { aiClient } from '../libs/aiClient.js';
import { env } from '../config/env.js';
import { AppError } from '../utils/errorHandler.js';
import {
  daysUntilExam,
  isValidDateStr,
  toDateStr,
  todayStr
} from '../utils/dateUtils.js';
import {
  ACTIVE_TOPIC_STATUSES,
  buildWeekStrip,
  getEffectiveDayCapacity,
  getUserScheduleData,
  recalculateCourseSchedule,
  syncOverdueFlagsForCourse
} from './roadmapScheduler.js';

/**
 * Materializes `course.syllabus_tree` into `roadmap_topics` & `checkpoints` rows.
 * Preserves existing topic status/cached_summary if already materialized.
 */
export async function materializeSyllabus(course) {
  const tree = course.syllabus_tree;
  if (!tree || !Array.isArray(tree.chapters) || tree.chapters.length === 0) {
    throw new AppError(400, 'Khóa học chưa có cây kiến thức (syllabusTree)', null, 'SYLLABUS_NOT_READY');
  }

  let baseCourse = null;
  if (course.base_course_id) {
    baseCourse = await db.findOne('base_courses', { id: course.base_course_id });
  }
  const sampleContents = baseCourse?.sample_contents || {};
  const existingTopics = await db.findMany('roadmap_topics', { course_id: course.id });
  const existingByKey = new Map(existingTopics.map((t) => [t.syllabus_topic_key, t]));
  const hiddenSet = new Set(course.hidden_topic_ids || []);

  let orderIndex = 1;
  const materialized = [];

  for (let chIdx = 0; chIdx < tree.chapters.length; chIdx += 1) {
    const ch = tree.chapters[chIdx];
    const chapterId = String(ch.id || `ch-${chIdx + 1}`);
    const chapterCode = String(ch.code || chIdx + 1);
    const chapterOrder = Number(ch.order || chIdx + 1);

    for (let tIdx = 0; tIdx < (ch.topics || []).length; tIdx += 1) {
      const t = ch.topics[tIdx];
      const topicCode = String(t.code || `${chapterCode}.${tIdx + 1}`);
      const topicKey = String(t.id || `${chapterId}-${topicCode}`);
      const existing = existingByKey.get(topicKey);
      const isHidden = Boolean(hiddenSet.has(topicKey) || (existing && hiddenSet.has(existing.id)));

      const preCached = sampleContents[topicKey]
        ? { ...sampleContents[topicKey], aiGenerated: true }
        : null;

      if (existing) {
        const updated = await db.updateOne(
          'roadmap_topics',
          { id: existing.id },
          {
            chapter_id: chapterId,
            chapter_code: chapterCode,
            chapter_title: ch.title,
            chapter_order: chapterOrder,
            topic_code: topicCode,
            title: t.title,
            order_index: orderIndex,
            prerequisites: Array.isArray(t.prerequisites) ? t.prerequisites : [],
            source_refs: Array.isArray(t.sourceRefs) ? t.sourceRefs : existing.source_refs || [],
            estimated_minutes: Number(t.estimatedMinutes || existing.estimated_minutes || 35),
            is_exam_focus: Boolean(t.isExamFocus ?? existing.is_exam_focus),
            is_hidden: isHidden,
            cached_summary: existing.cached_summary || preCached
          }
        );
        materialized.push(updated);
      } else {
        const inserted = await db.insert('roadmap_topics', {
          course_id: course.id,
          syllabus_topic_key: topicKey,
          chapter_id: chapterId,
          chapter_code: chapterCode,
          chapter_title: ch.title,
          chapter_order: chapterOrder,
          topic_code: topicCode,
          title: t.title,
          order_index: orderIndex,
          prerequisites: Array.isArray(t.prerequisites) ? t.prerequisites : [],
          source_refs: Array.isArray(t.sourceRefs) ? t.sourceRefs : [],
          estimated_minutes: Number(t.estimatedMinutes || 35),
          scheduled_date: null,
          status: 'pending',
          overdue: false,
          is_exam_focus: Boolean(t.isExamFocus),
          is_hidden: isHidden,
          reschedule_count: 0,
          diagnostic_note: null,
          cached_summary: preCached,
          completed_at: null
        });
        materialized.push(inserted);
      }
      orderIndex += 1;
    }
  }

  // Ensure Chapter Checkpoints and Final Checkpoint exist
  const existingCheckpoints = await db.findMany('checkpoints', { course_id: course.id });
  for (let chIdx = 0; chIdx < tree.chapters.length; chIdx += 1) {
    const ch = tree.chapters[chIdx];
    const chapterId = String(ch.id || `ch-${chIdx + 1}`);
    const chapterCode = String(ch.code || chIdx + 1);
    const chapterOrder = Number(ch.order || chIdx + 1);
    const exists = existingCheckpoints.find((cp) => cp.type === 'chapter' && cp.chapter_id === chapterId);
    if (!exists) {
      await db.insert('checkpoints', {
        course_id: course.id,
        chapter_id: chapterId,
        chapter_order: chapterOrder,
        type: 'chapter',
        title: `Checkpoint chương ${chapterCode}`,
        duration_minutes: 25,
        question_count: Math.min(20, Math.max(10, (ch.topics?.length || 3) * 3))
      });
    }
  }

  const hasFinal = existingCheckpoints.some((cp) => cp.type === 'final');
  if (!hasFinal) {
    await db.insert('checkpoints', {
      course_id: course.id,
      chapter_id: null,
      chapter_order: 999,
      type: 'final',
      title: `Kiểm tra tổng hợp · ${course.title}`,
      duration_minutes: 60,
      question_count: 20
    });
  }

  return materialized;
}

export const roadmapService = {
  async generateRoadmap(
    course,
    userId,
    {
      assessmentMode = 'self_assess',
      knownChapterIds = [],
      knownTopicIds = [],
      dailyStudyMinutes,
      strategy = 'normal',
      skipTopicIds = []
    }
  ) {
    if (!course.syllabus_tree || !course.syllabus_tree.chapters?.length) {
      throw new AppError(400, 'Khóa học chưa có cây kiến thức (syllabusTree)', null, 'SYLLABUS_NOT_READY');
    }
    if (new Date(course.exam_datetime).getTime() <= Date.now()) {
      throw new AppError(400, 'Ngày giờ thi phải nằm ở tương lai', null, 'INVALID_EXAM_DATE');
    }

    const coursePatch = { status: 'active', strategy };
    if (dailyStudyMinutes !== undefined) {
      coursePatch.daily_study_minutes = dailyStudyMinutes;
    }
    const updatedCourse = await db.updateOne('courses', { id: course.id }, coursePatch);

    const topics = await materializeSyllabus(updatedCourse);
    const knownChSet = new Set(knownChapterIds);
    const knownTopicSet = new Set(knownTopicIds);
    const skipSet = new Set(skipTopicIds);
    const nowIso = new Date().toISOString();

    for (const topic of topics) {
      if (skipSet.has(topic.id) || skipSet.has(topic.syllabus_topic_key)) {
        await db.updateOne('roadmap_topics', { id: topic.id }, { status: 'skipped', overdue: false });
        continue;
      }

      if (assessmentMode === 'self_assess') {
        const isKnown =
          knownChSet.has(topic.chapter_id) ||
          knownChSet.has(topic.chapter_code) ||
          knownTopicSet.has(topic.id) ||
          knownTopicSet.has(topic.syllabus_topic_key) ||
          knownTopicSet.has(topic.topic_code);

        if (isKnown) {
          await db.updateOne(
            'roadmap_topics',
            { id: topic.id },
            { status: 'completed', overdue: false, completed_at: nowIso }
          );
        }
      }
    }

    const { capacityCheck } = await recalculateCourseSchedule(updatedCourse, userId, {
      strategy,
      preferCourseDailyMinutes: dailyStudyMinutes !== undefined
    });

    const roadmap = await this.getRoadmap(updatedCourse, userId);
    return {
      roadmap,
      capacityCheck
    };
  },

  async getRoadmap(course, userId, { view = 'chapter', weekStart } = {}) {
    const today = todayStr();
    if (weekStart && !isValidDateStr(weekStart)) {
      throw new AppError(400, 'Tham số weekStart phải đúng định dạng YYYY-MM-DD');
    }

    const allTopics = await syncOverdueFlagsForCourse(course.id, today);
    const visibleTopics = allTopics.filter((t) => !t.is_hidden);
    if (visibleTopics.length === 0) {
      throw new AppError(404, 'Khóa học chưa có lộ trình học tập', null, 'ROADMAP_NOT_FOUND');
    }

    const checkpoints = await db.findMany('checkpoints', { course_id: course.id }, { orderBy: 'chapter_order', ascending: true });
    const scheduleData = await getUserScheduleData(userId);

    const total = visibleTopics.length;
    const completed = visibleTopics.filter((t) => t.status === 'completed').length;
    const skipped = visibleTopics.filter((t) => t.status === 'skipped').length;
    const remainingTopics = visibleTopics.filter((t) => ACTIVE_TOPIC_STATUSES.includes(t.status));
    const remaining = remainingTopics.length;
    const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
    const remainingEstimatedMinutes = remainingTopics.reduce((sum, t) => sum + Number(t.estimated_minutes || 0), 0);

    // Pick the single highlighted "Học tiếp ->" topic
    const currentNextTopic =
      remainingTopics.find((t) => t.status === 'in_progress') ||
      remainingTopics.find((t) => toDateStr(t.scheduled_date) === today) ||
      remainingTopics[0] ||
      null;

    // Group visible topics by chapter
    const chapterMap = new Map();
    for (const t of visibleTopics) {
      if (!chapterMap.has(t.chapter_id)) {
        chapterMap.set(t.chapter_id, {
          id: t.chapter_id,
          code: t.chapter_code,
          title: t.chapter_title,
          order: t.chapter_order,
          topics: []
        });
      }
      chapterMap.get(t.chapter_id).topics.push(t);
    }

    const chapters = Array.from(chapterMap.values())
      .sort((a, b) => a.order - b.order)
      .map((ch) => {
        const totalCount = ch.topics.length;
        const completedCount = ch.topics.filter((t) => t.status === 'completed').length;
        const totalEstimatedMinutes = ch.topics.reduce((sum, t) => sum + Number(t.estimated_minutes || 0), 0);
        const hasActiveOrCurrent = ch.topics.some(
          (t) => t.status === 'in_progress' || t.status === 'needs_review' || (currentNextTopic && t.id === currentNextTopic.id)
        );
        let chStatus = 'upcoming';
        if (completedCount === totalCount && totalCount > 0) chStatus = 'completed';
        else if (completedCount > 0 || hasActiveOrCurrent) chStatus = 'in_progress';

        const cp = checkpoints.find((c) => c.type === 'chapter' && c.chapter_id === ch.id) || null;

        return {
          id: ch.id,
          code: ch.code,
          title: ch.title,
          status: chStatus,
          completedCount,
          totalCount,
          totalEstimatedMinutes,
          chapterCheckpoint: cp
            ? {
                id: cp.id,
                title: cp.title,
                durationMinutes: cp.duration_minutes,
                unlocked: chStatus === 'completed' || completedCount >= Math.max(1, totalCount - 1)
              }
            : null,
          topics: ch.topics.map((t) => ({
            id: t.id,
            code: t.topic_code,
            title: t.title,
            status: t.status,
            isCurrentNext: Boolean(currentNextTopic && t.id === currentNextTopic.id),
            scheduledDate: toDateStr(t.scheduled_date),
            estimatedMinutes: Number(t.estimated_minutes || 30),
            overdue: Boolean(t.overdue),
            isExamFocus: Boolean(t.is_exam_focus),
            rescheduleCount: Number(t.reschedule_count || 0),
            diagnosticNote: t.diagnostic_note || null
          }))
        };
      });

    const weekStrip = buildWeekStrip({
      topics: visibleTopics,
      weeklyTemplate: scheduleData.weeklyTemplate,
      overridesMap: scheduleData.overridesMap,
      refDate: today,
      weekStart,
      courseDailyMinutes: course.daily_study_minutes,
      hasCustomTemplate: Boolean(scheduleData.templateRow)
    });

    const availableToday = getEffectiveDayCapacity(
      today,
      scheduleData.weeklyTemplate,
      scheduleData.overridesMap,
      course.daily_study_minutes,
      Boolean(scheduleData.templateRow)
    );

    const todayTasks =
      availableToday === 0
        ? []
        : visibleTopics
            .filter((t) => toDateStr(t.scheduled_date) === today && ACTIVE_TOPIC_STATUSES.includes(t.status))
            .map((t) => ({
              topicId: t.id,
              code: t.topic_code,
              title: t.title,
              estimatedMinutes: Number(t.estimated_minutes || 30),
              status: t.status
            }));

    const finalCp = checkpoints.find((c) => c.type === 'final') || null;
    const overdueTopics = visibleTopics
      .filter((t) => Boolean(t.overdue))
      .map((t) => ({
        topicId: t.id,
        code: t.topic_code,
        title: t.title,
        chapterTitle: t.chapter_title,
        scheduledDate: toDateStr(t.scheduled_date),
        estimatedMinutes: Number(t.estimated_minutes || 30),
        status: t.status,
        rescheduleCount: Number(t.reschedule_count || 0)
      }));

    return {
      view,
      course: {
        id: course.id,
        title: course.title,
        symbol: course.symbol,
        accentColor: course.accent_color,
        examDateTime: course.exam_datetime,
        daysUntilExam: daysUntilExam(course.exam_datetime, today),
        dailyStudyMinutes: Number(course.daily_study_minutes || 45)
      },
      progress: {
        completed,
        skipped,
        remaining,
        total,
        percent,
        remainingEstimatedMinutes
      },
      chapters,
      weekStrip,
      todayTasks,
      finalCheckpoint: finalCp
        ? {
            id: finalCp.id,
            title: finalCp.title,
            durationMinutes: finalCp.duration_minutes,
            unlocked: remaining === 0 || percent >= 50
          }
        : null,
      overdueTopics
    };
  },

  async getTopicDetail(course, topicId, userId) {
    let topic = await db.findOne('roadmap_topics', { id: topicId, course_id: course.id });
    if (!topic) {
      throw new AppError(404, 'Không tìm thấy chủ đề trong khóa học này', null, 'TOPIC_NOT_FOUND');
    }

    // State Machine: pending -> in_progress, needs_review -> in_progress
    if (topic.status === 'pending' || topic.status === 'needs_review') {
      topic = await db.updateOne('roadmap_topics', { id: topic.id }, { status: 'in_progress' });
    }

    // Read cached summary first -> base_courses sample_contents -> AI Service
    let summaryData = topic.cached_summary;
    if (!summaryData && course.base_course_id) {
      const baseCourse = await db.findOne('base_courses', { id: course.base_course_id });
      const sample = baseCourse?.sample_contents?.[topic.syllabus_topic_key];
      if (sample) {
        summaryData = { ...sample, aiGenerated: true };
        await db.updateOne('roadmap_topics', { id: topic.id }, { cached_summary: summaryData });
      }
    }

    if (!summaryData) {
      const onboarding = await db.findOne('onboarding_profiles', { user_id: userId });
      summaryData = await aiClient.generateTopicSummary({
        userId,
        courseId: course.id,
        baseCourseId: course.base_course_id || undefined,
        topicId: topic.id,
        topicTitle: topic.title,
        sourceRefs: topic.source_refs || [],
        learnerType: onboarding?.learner_type || 'student_year_1',
        goalLevel: onboarding?.goal_level || 'good',
        diagnosticGapNote: topic.diagnostic_note || undefined
      });
      await db.updateOne('roadmap_topics', { id: topic.id }, { cached_summary: summaryData });
    }

    const allTopics = await db.findMany('roadmap_topics', { course_id: course.id }, { orderBy: 'order_index', ascending: true });
    const visibleTopics = allTopics.filter((t) => !t.is_hidden);
    const chapterTopics = visibleTopics.filter((t) => t.chapter_id === topic.chapter_id);
    const chapterCompletedCount = chapterTopics.filter((t) => t.status === 'completed').length;

    const chapterCp = await db.findOne('checkpoints', {
      course_id: course.id,
      chapter_id: topic.chapter_id,
      type: 'chapter'
    });

    const attempts = await db.findMany(
      'assessment_attempts',
      { user_id: userId, topic_id: topic.id, type: 'micro_quiz' },
      { orderBy: 'created_at', ascending: false, limit: 1 }
    );
    const lastAttemptRow = attempts[0] || null;

    const curIdx = visibleTopics.findIndex((t) => t.id === topic.id);
    const nextTopic = curIdx >= 0 ? visibleTopics.slice(curIdx + 1).find((t) => t.status !== 'skipped') : null;

    return {
      breadcrumb: {
        courseTitle: course.title,
        chapterCode: topic.chapter_code,
        chapterTitle: topic.chapter_title,
        topicTitle: topic.title
      },
      topic: {
        id: topic.id,
        code: topic.topic_code,
        title: topic.title,
        status: topic.status,
        scheduledDate: toDateStr(topic.scheduled_date),
        estimatedMinutes: Number(topic.estimated_minutes || 30),
        overdue: Boolean(topic.overdue),
        isExamFocus: Boolean(topic.is_exam_focus),
        diagnosticNote: topic.diagnostic_note || null
      },
      summaryMarkdownLaTeX: summaryData.summaryMarkdownLaTeX || '',
      keyFormulasLaTeX: summaryData.keyFormulasLaTeX || [],
      workedExamples: summaryData.workedExamples || [],
      commonMistakesLaTeX: summaryData.commonMistakesLaTeX || [],
      citations: summaryData.citations || [],
      aiGenerated: true,
      chapterSidebar: {
        chapterId: topic.chapter_id,
        code: topic.chapter_code,
        title: topic.chapter_title,
        completedCount: chapterCompletedCount,
        totalCount: chapterTopics.length,
        topics: chapterTopics.map((t) => ({
          id: t.id,
          code: t.topic_code,
          title: t.title,
          status: t.status
        })),
        checkpoint: chapterCp
          ? {
              id: chapterCp.id,
              title: chapterCp.title,
              unlocked: chapterCompletedCount >= Math.max(1, chapterTopics.length - 1)
            }
          : null
      },
      microQuizSummary: {
        questionCount: 10,
        passThreshold: env.microQuizPassThreshold,
        lastAttempt: lastAttemptRow
          ? {
              attemptId: lastAttemptRow.id,
              scorePercent: lastAttemptRow.score_percent !== null ? Number(lastAttemptRow.score_percent) : null,
              passed: lastAttemptRow.passed,
              submittedAt: lastAttemptRow.submitted_at
            }
          : null
      },
      nextTopicId: nextTopic?.id || null
    };
  },

  async restoreTopic(course, topicId, userId) {
    const topic = await db.findOne('roadmap_topics', { id: topicId, course_id: course.id });
    if (!topic) {
      throw new AppError(404, 'Không tìm thấy chủ đề', null, 'TOPIC_NOT_FOUND');
    }
    if (topic.status !== 'skipped') {
      throw new AppError(400, 'Chủ đề hiện không ở trạng thái skipped', null, 'TOPIC_NOT_SKIPPED');
    }

    await db.updateOne('roadmap_topics', { id: topic.id }, { status: 'pending', overdue: false });
    const { capacityCheck } = await recalculateCourseSchedule(course, userId);
    const updated = await db.findOne('roadmap_topics', { id: topic.id });

    return {
      topic: {
        id: updated.id,
        status: updated.status,
        scheduledDate: toDateStr(updated.scheduled_date)
      },
      ...(capacityCheck.isSufficient
        ? {}
        : {
            capacityWarning: {
              shortfallMinutes: capacityCheck.shortfallMinutes,
              suggestions: capacityCheck.suggestions
            }
          })
    };
  },

  async askTopicQA(course, topicId, userId, { question, chatHistory = [] }) {
    const topic = await db.findOne('roadmap_topics', { id: topicId, course_id: course.id });
    if (!topic) {
      throw new AppError(404, 'Không tìm thấy chủ đề', null, 'TOPIC_NOT_FOUND');
    }

    const aiRes = await aiClient.askTopicQA({
      userId,
      courseId: course.id,
      baseCourseId: course.base_course_id || undefined,
      topicId: topic.id,
      topicTitle: topic.title,
      question,
      chatHistory
    });

    return {
      answerMarkdownLaTeX: aiRes.answerMarkdownLaTeX,
      citations: aiRes.citations || [],
      isOffTopic: Boolean(aiRes.isOffTopic),
      aiGenerated: true
    };
  },

  async getDashboard(userId, dateQuery) {
    const date = dateQuery || todayStr();
    if (!isValidDateStr(date)) {
      throw new AppError(400, 'Tham số date phải đúng định dạng YYYY-MM-DD');
    }

    const scheduleData = await getUserScheduleData(userId);
    const availableMinutesToday = getEffectiveDayCapacity(
      date,
      scheduleData.weeklyTemplate,
      scheduleData.overridesMap,
      scheduleData.defaultDailyMinutes,
      Boolean(scheduleData.templateRow)
    );
    const isRestDay = availableMinutesToday === 0;

    const userCourses = await db.findMany('courses', { user_id: userId }, { orderBy: 'exam_datetime', ascending: true });
    const activeCourses = userCourses.filter((c) => c.status !== 'draft');

    const allVisibleTopics = [];
    const todayCandidates = [];
    const coursesSummary = [];
    const overdueByCourse = [];
    let totalOverdueCount = 0;

    for (const course of activeCourses) {
      const topics = await syncOverdueFlagsForCourse(course.id, date);
      const visible = topics.filter((t) => !t.is_hidden);
      allVisibleTopics.push(...visible);

      const completed = visible.filter((t) => t.status === 'completed').length;
      const skipped = visible.filter((t) => t.status === 'skipped').length;
      const remainingList = visible.filter((t) => ACTIVE_TOPIC_STATUSES.includes(t.status));
      const remainingEstimatedMinutes = remainingList.reduce((sum, t) => sum + Number(t.estimated_minutes || 0), 0);

      coursesSummary.push({
        id: course.id,
        title: course.title,
        symbol: course.symbol,
        accentColor: course.accent_color,
        examDateTime: course.exam_datetime,
        daysUntilExam: daysUntilExam(course.exam_datetime, date),
        progress: {
          completed,
          skipped,
          remaining: remainingList.length,
          total: visible.length,
          remainingEstimatedMinutes
        }
      });

      const overdueTopics = visible.filter((t) => Boolean(t.overdue));
      if (overdueTopics.length > 0) {
        totalOverdueCount += overdueTopics.length;
        overdueByCourse.push({
          courseId: course.id,
          courseTitle: course.title,
          overdueCount: overdueTopics.length
        });
      }

      for (const t of visible) {
        if (toDateStr(t.scheduled_date) === date && ACTIVE_TOPIC_STATUSES.includes(t.status)) {
          todayCandidates.push({
            courseId: course.id,
            courseTitle: course.title,
            topicId: t.id,
            topicCode: t.topic_code,
            title: t.title,
            status: t.status,
            estimatedMinutes: Number(t.estimated_minutes || 30),
            isExamFocus: Boolean(t.is_exam_focus)
          });
        }
      }
    }

    // Fit todayTasks to availableMinutesToday (always showing at least 1 task if not a rest day & scheduled today)
    const todayTasks = [];
    if (!isRestDay) {
      let acc = 0;
      for (const task of todayCandidates) {
        if (todayTasks.length === 0 || acc + task.estimatedMinutes <= availableMinutesToday) {
          todayTasks.push(task);
          acc += task.estimatedMinutes;
        }
      }
    }

    const weekStrip = buildWeekStrip({
      topics: allVisibleTopics,
      weeklyTemplate: scheduleData.weeklyTemplate,
      overridesMap: scheduleData.overridesMap,
      refDate: date,
      courseDailyMinutes: scheduleData.defaultDailyMinutes,
      hasCustomTemplate: Boolean(scheduleData.templateRow)
    });

    return {
      date,
      availableMinutesToday,
      isRestDay,
      weekStrip,
      todayTasks,
      courses: coursesSummary,
      overdueBanner: {
        hasOverdue: totalOverdueCount > 0,
        totalOverdueCount,
        byCourse: overdueByCourse
      }
    };
  }
};
