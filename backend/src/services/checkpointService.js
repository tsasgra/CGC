import crypto from 'node:crypto';
import { db } from '../libs/db.js';
import { aiClient } from '../libs/aiClient.js';
import { AppError } from '../utils/errorHandler.js';
import { toDateStr, todayStr } from '../utils/dateUtils.js';
import { findEarliestReviewSlot, recalculateCourseSchedule } from './roadmapScheduler.js';
import { roadmapService } from './roadmapService.js';

function sanitizeCheckpointQuestions(questions, isFinal) {
  return (questions || []).map((q) => ({
    id: q.id,
    chapterId: q.chapterId || null,
    topicId: q.topicId || null,
    type: q.type || 'mcq',
    promptLaTeX: q.promptLaTeX,
    ...(q.optionsLaTeX ? { optionsLaTeX: q.optionsLaTeX } : {}),
    ...(!isFinal && q.hintLaTeX ? { hintLaTeX: q.hintLaTeX } : {})
  }));
}

export const checkpointService = {
  async startCheckpoint(course, checkpoint, userId, { includeSkipped = false } = {}) {
    const attemptType = checkpoint.type === 'final' ? 'final_checkpoint' : 'chapter_checkpoint';
    const nowMs = Date.now();

    // Check active unexpired attempt -> 409 returning current session
    const existingAttempts = await db.findMany(
      'assessment_attempts',
      { user_id: userId, checkpoint_id: checkpoint.id, type: attemptType },
      { orderBy: 'created_at', ascending: false }
    );
    const active = existingAttempts.find(
      (a) => !a.submitted_at && (!a.expires_at || new Date(a.expires_at).getTime() > nowMs)
    );
    if (active) {
      throw new AppError(
        409,
        'Đang có phiên làm bài Checkpoint chưa hết giờ',
        {
          attemptId: active.id,
          checkpointId: checkpoint.id,
          type: checkpoint.type,
          durationMinutes: checkpoint.duration_minutes,
          startedAt: active.started_at,
          expiresAt: active.expires_at,
          questions: sanitizeCheckpointQuestions(active.questions_snapshot, checkpoint.type === 'final'),
          savedAnswers: active.draft_answers || [],
          aiGenerated: true
        },
        'ACTIVE_CHECKPOINT_SESSION'
      );
    }

    const allTopics = await db.findMany('roadmap_topics', { course_id: course.id }, { orderBy: 'order_index', ascending: true });
    const visibleTopics = allTopics.filter((t) => !t.is_hidden);
    const scopedTopics =
      checkpoint.type === 'chapter'
        ? visibleTopics.filter((t) => t.chapter_id === checkpoint.chapter_id)
        : visibleTopics;

    // Group into chapterWeights
    const byChapter = new Map();
    for (const t of scopedTopics) {
      if (!byChapter.has(t.chapter_id)) byChapter.set(t.chapter_id, []);
      byChapter.get(t.chapter_id).push(t);
    }
    const totalCount = scopedTopics.length || 1;
    const chapterWeights = Array.from(byChapter.entries()).map(([chapterId, list]) => ({
      chapterId,
      weight: Math.max(0.01, Number((list.length / totalCount).toFixed(2))),
      topics: list.map((t) => ({
        topicId: t.id,
        title: t.title,
        isSkipped: t.status === 'skipped',
        isExamFocus: Boolean(t.is_exam_focus)
      }))
    }));

    const onboarding = await db.findOne('onboarding_profiles', { user_id: userId });
    const targetQuestionCount = checkpoint.question_count || (checkpoint.type === 'final' ? 20 : 12);

    // Try pre-seeded math question bank from base_course for rich realistic math questions when AI fallback is active
    let questions = [];
    if (course.base_course_id) {
      const baseCourse = await db.findOne('base_courses', { id: course.base_course_id });
      const sampleQuizzes = baseCourse?.sample_quizzes || {};
      const eligible = scopedTopics.filter((t) => includeSkipped || t.status !== 'skipped');
      for (const t of eligible) {
        const bank = sampleQuizzes[t.syllabus_topic_key] || [];
        for (const q of bank) {
          questions.push({
            ...q,
            id: crypto.randomUUID(),
            chapterId: t.chapter_id,
            topicId: t.id,
            ...(checkpoint.type === 'final' ? { hintLaTeX: undefined } : {})
          });
        }
      }
      if (questions.length > targetQuestionCount) {
        questions = questions.slice(0, targetQuestionCount);
      }
    }

    if (questions.length < Math.min(10, targetQuestionCount)) {
      const aiRes = await aiClient.generateCheckpoint({
        userId,
        courseId: course.id,
        baseCourseId: course.base_course_id || undefined,
        checkpointType: checkpoint.type,
        chapterWeights,
        goalLevel: onboarding?.goal_level || 'good',
        questionCount: targetQuestionCount,
        includeSkippedTopics: includeSkipped
      });
      if (aiRes.questions?.length) {
        questions = aiRes.questions.map((q) => ({
          ...q,
          id: q.id || crypto.randomUUID(),
          ...(checkpoint.type === 'final' ? { hintLaTeX: undefined } : {})
        }));
      }
    }

    const startedAt = new Date(nowMs).toISOString();
    const expiresAt = new Date(nowMs + Number(checkpoint.duration_minutes || 30) * 60 * 1000).toISOString();

    const attempt = await db.insert('assessment_attempts', {
      user_id: userId,
      course_id: course.id,
      topic_id: null,
      checkpoint_id: checkpoint.id,
      type: attemptType,
      title: checkpoint.title,
      questions_snapshot: questions,
      draft_answers: [],
      submitted_answers: null,
      results: null,
      weak_topics: null,
      gap_report_by_chapter: null,
      score_percent: null,
      readiness_score: null,
      passed: null,
      include_skipped: Boolean(includeSkipped),
      auto_submitted_by_timer: false,
      started_at: startedAt,
      expires_at: expiresAt,
      submitted_at: null
    });

    return {
      attemptId: attempt.id,
      checkpointId: checkpoint.id,
      type: checkpoint.type,
      durationMinutes: Number(checkpoint.duration_minutes || 30),
      startedAt,
      expiresAt,
      questions: sanitizeCheckpointQuestions(questions, checkpoint.type === 'final'),
      savedAnswers: [],
      aiGenerated: true
    };
  },

  async submitCheckpoint(attempt, userId, { answers = [], autoSubmittedByTimer = false }) {
    if (attempt.type !== 'chapter_checkpoint' && attempt.type !== 'final_checkpoint') {
      throw new AppError(400, 'Lượt làm bài này không phải Checkpoint');
    }
    if (attempt.submitted_at) {
      throw new AppError(400, 'Bài Checkpoint này đã được nộp trước đó', null, 'ALREADY_SUBMITTED');
    }

    const course = await db.findOne('courses', { id: attempt.course_id });
    const allTopics = await db.findMany('roadmap_topics', { course_id: attempt.course_id });
    const topicById = new Map(allTopics.map((t) => [t.id, t]));

    const topicMetadata = allTopics.map((t) => ({
      topicId: t.id,
      chapterId: t.chapter_id,
      isSkipped: t.status === 'skipped',
      isExamFocus: Boolean(t.is_exam_focus)
    }));

    const graded = await aiClient.gradeAssessment({
      assessmentType: attempt.type,
      questions: attempt.questions_snapshot || [],
      userAnswers: answers,
      topicMetadata
    });

    const qMap = new Map((attempt.questions_snapshot || []).map((q) => [String(q.id), q]));
    const results = (graded.gradedItems || []).map((item) => {
      const q = qMap.get(String(item.questionId));
      const cit = item.sourceCitation || q?.sourceCitation || { fileName: 'tailieu.pdf', pageNumber: 1 };
      return {
        questionId: item.questionId,
        topicId: item.topicId || q?.topicId || null,
        isCorrect: Boolean(item.isCorrect),
        correctAnswerLaTeX: q?.correctAnswerLaTeX || item.correctAnswerLaTeX || '',
        explanationLaTeX: item.explanationLaTeX || q?.explanationLaTeX || '',
        citation: {
          sourceLabel: cit.sourceLabel || `${cit.fileName || 'tailieu.pdf'}${cit.pageNumber ? `, trang ${cit.pageNumber}` : ''}`,
          fileName: cit.fileName || 'tailieu.pdf',
          pageNumber: cit.pageNumber ?? null
        }
      };
    });

    const weakTopicIds = Array.from(new Set(graded.weakTopicIds || results.filter((r) => !r.isCorrect && r.topicId).map((r) => r.topicId)));
    const weakTopics = weakTopicIds
      .map((tid) => topicById.get(tid))
      .filter(Boolean)
      .map((t) => ({
        topicId: t.id,
        title: t.title,
        learnUrl: `/courses/${attempt.course_id}/learn/${t.id}`,
        wasSkipped: t.status === 'skipped'
      }));

    // Chapter Checkpoint: automatically transition wrong topics to needs_review & schedule review
    if (attempt.type === 'chapter_checkpoint' && course) {
      for (const wt of weakTopics) {
        const topic = topicById.get(wt.topicId);
        if (!topic) continue;
        const slot = await findEarliestReviewSlot({ course, userId, topic });
        await db.updateOne(
          'roadmap_topics',
          { id: topic.id },
          {
            status: 'needs_review',
            scheduled_date: slot.scheduledDate,
            overdue: false
          }
        );
      }
    }

    const isFinal = attempt.type === 'final_checkpoint';
    const scorePercent = Number(graded.scorePercent ?? 0);
    const readinessScore = isFinal ? Number(graded.readinessScore ?? scorePercent) : undefined;
    const gapReportByChapter = isFinal ? (graded.gapReportByChapter || []) : undefined;
    const hasDaysLeft = course ? toDateStr(course.exam_datetime) > todayStr() : false;
    const canGenerateRevisionRoadmap = Boolean(isFinal && weakTopics.length > 0 && hasDaysLeft);

    await db.updateOne(
      'assessment_attempts',
      { id: attempt.id },
      {
        submitted_answers: answers,
        results,
        weak_topics: weakTopics,
        gap_report_by_chapter: gapReportByChapter || null,
        score_percent: scorePercent,
        readiness_score: readinessScore ?? null,
        passed: scorePercent >= 70,
        auto_submitted_by_timer: Boolean(autoSubmittedByTimer),
        submitted_at: new Date().toISOString()
      }
    );

    return {
      attemptId: attempt.id,
      type: isFinal ? 'final' : 'chapter',
      scorePercent,
      ...(isFinal ? { readinessScore } : {}),
      results,
      weakTopics,
      ...(isFinal ? { gapReportByChapter } : {}),
      canGenerateRevisionRoadmap
    };
  },

  async getCheckpointAttempt(attempt) {
    if (attempt.type !== 'chapter_checkpoint' && attempt.type !== 'final_checkpoint') {
      throw new AppError(400, 'Lượt làm bài này không phải Checkpoint');
    }
    const course = await db.findOne('courses', { id: attempt.course_id });
    const isFinal = attempt.type === 'final_checkpoint';
    const weakTopics = attempt.weak_topics || [];
    const hasDaysLeft = course ? toDateStr(course.exam_datetime) > todayStr() : false;

    return {
      attempt: {
        id: attempt.id,
        courseId: attempt.course_id,
        checkpointId: attempt.checkpoint_id,
        type: isFinal ? 'final' : 'chapter',
        title: attempt.title,
        startedAt: attempt.started_at,
        expiresAt: attempt.expires_at,
        submittedAt: attempt.submitted_at,
        autoSubmittedByTimer: Boolean(attempt.auto_submitted_by_timer)
      },
      scorePercent: attempt.score_percent !== null ? Number(attempt.score_percent) : null,
      ...(isFinal && attempt.readiness_score !== null ? { readinessScore: Number(attempt.readiness_score) } : {}),
      results: attempt.results || [],
      weakTopics,
      ...(isFinal ? { gapReportByChapter: attempt.gap_report_by_chapter || [] } : {}),
      canGenerateRevisionRoadmap: Boolean(isFinal && attempt.submitted_at && weakTopics.length > 0 && hasDaysLeft)
    };
  },

  async generateRevisionRoadmap(attempt, userId, { includeSkippedWeakTopics = false, selectedTopicIds } = {}) {
    if (attempt.type !== 'final_checkpoint') {
      throw new AppError(400, 'Chỉ có thể tạo lộ trình ôn tập mới từ kết quả Final Checkpoint', null, 'NOT_FINAL_CHECKPOINT');
    }
    if (!attempt.submitted_at) {
      throw new AppError(400, 'Cần nộp bài Final Checkpoint trước khi tạo lộ trình ôn tập mới', null, 'NOT_SUBMITTED');
    }

    const course = await db.findOne('courses', { id: attempt.course_id });
    if (!course) {
      throw new AppError(404, 'Không tìm thấy khóa học');
    }
    if (toDateStr(course.exam_datetime) <= todayStr()) {
      throw new AppError(400, 'Đã sát hoặc quá ngày thi, không thể tạo lộ trình ôn tập mới', null, 'EXAM_DATE_TOO_CLOSE');
    }

    const weakTopics = attempt.weak_topics || [];
    let targetIds;
    if (selectedTopicIds && selectedTopicIds.length > 0) {
      targetIds = selectedTopicIds;
    } else {
      targetIds = weakTopics
        .filter((w) => includeSkippedWeakTopics || !w.wasSkipped)
        .map((w) => w.topicId);
    }

    if (!targetIds.length) {
      throw new AppError(400, 'Không còn chủ đề yếu nào để tạo lộ trình ôn tập mới', null, 'NO_WEAK_TOPICS');
    }

    let reviewTopicCount = 0;
    for (const tid of targetIds) {
      const topic = await db.findOne('roadmap_topics', { id: tid, course_id: course.id });
      if (!topic) continue;
      await db.updateOne('roadmap_topics', { id: topic.id }, { status: 'needs_review', overdue: false });
      reviewTopicCount += 1;
    }

    if (reviewTopicCount === 0) {
      throw new AppError(400, 'Không tìm thấy chủ đề hợp lệ nào trong khóa học này');
    }

    const { capacityCheck } = await recalculateCourseSchedule(course, userId);
    const updatedRoadmap = await roadmapService.getRoadmap(course, userId);

    return {
      updatedRoadmap,
      reviewTopicCount,
      ...(capacityCheck.isSufficient
        ? {}
        : {
            capacityWarning: {
              shortfallMinutes: capacityCheck.shortfallMinutes,
              suggestions: capacityCheck.suggestions
            }
          })
    };
  }
};
