import crypto from 'node:crypto';
import { db } from '../libs/db.js';
import { aiClient } from '../libs/aiClient.js';
import { env } from '../config/env.js';
import { AppError } from '../utils/errorHandler.js';
import { gradeQuestionsLocally } from '../utils/mathGraderFallback.js';
import { findEarliestReviewSlot } from './roadmapScheduler.js';

function formatQuizQuestionsForClient(questions) {
  return (questions || []).map((q, idx) => ({
    id: q.id,
    order: idx + 1,
    type: q.type || 'mcq',
    promptLaTeX: q.promptLaTeX,
    ...(q.optionsLaTeX ? { optionsLaTeX: q.optionsLaTeX } : {}),
    hintLaTeX: q.hintLaTeX || 'Xem lại phần Công thức trọng tâm và Ví dụ minh họa.'
  }));
}

export const quizService = {
  async startMicroQuiz(course, topic, userId, { retake = false, questionCount = 10 } = {}) {
    const breadcrumb = {
      courseTitle: course.title,
      chapterTitle: topic.chapter_title,
      topicCode: topic.topic_code,
      topicTitle: topic.title
    };

    // Resume unfinished attempt unless retake=true or requested questionCount exceeds old attempt
    if (!retake) {
      const existing = await db.findMany(
        'assessment_attempts',
        { user_id: userId, topic_id: topic.id, type: 'micro_quiz' },
        { orderBy: 'created_at', ascending: false }
      );
      const inProgress = existing.find(
        (a) => !a.submitted_at && (a.questions_snapshot || []).length >= questionCount
      );
      if (inProgress) {
        return {
          attemptId: inProgress.id,
          topicId: topic.id,
          breadcrumb,
          passThreshold: env.microQuizPassThreshold,
          questions: formatQuizQuestionsForClient(inProgress.questions_snapshot),
          savedAnswers: inProgress.draft_answers || [],
          aiGenerated: true
        };
      }
    }

    // Collect hashes of previously seen questions for exclusion when retaking
    const priorAttempts = await db.findMany('assessment_attempts', {
      user_id: userId,
      topic_id: topic.id,
      type: 'micro_quiz'
    });
    const excludeHashes = new Set();
    for (const a of priorAttempts) {
      for (const q of a.questions_snapshot || []) {
        if (q.questionHash) excludeHashes.add(q.questionHash);
      }
    }

    let questions = [];
    if (!retake && course.base_course_id) {
      const baseCourse = await db.findOne('base_courses', { id: course.base_course_id });
      const cachedBank = baseCourse?.sample_quizzes?.[topic.syllabus_topic_key];
      if (Array.isArray(cachedBank) && cachedBank.length >= questionCount) {
        questions = cachedBank.slice(0, questionCount).map((q) => ({
          ...q,
          id: q.id || crypto.randomUUID(),
          topicId: topic.id
        }));
      }
    }

    if (questions.length === 0) {
      const onboarding = await db.findOne('onboarding_profiles', { user_id: userId });
      const aiRes = await aiClient.generateMicroQuiz({
        userId,
        courseId: course.id,
        baseCourseId: course.base_course_id || undefined,
        topicId: topic.id,
        topicTitle: topic.title,
        goalLevel: onboarding?.goal_level || 'good',
        questionCount,
        excludeQuestionHashes: Array.from(excludeHashes)
      });
      questions = (aiRes.questions || []).map((q) => ({
        ...q,
        id: q.id || crypto.randomUUID(),
        topicId: topic.id
      }));
    }

    const attempt = await db.insert('assessment_attempts', {
      user_id: userId,
      course_id: course.id,
      topic_id: topic.id,
      checkpoint_id: null,
      type: 'micro_quiz',
      title: `Kiểm tra nhanh · ${topic.topic_code} ${topic.title}`,
      questions_snapshot: questions,
      draft_answers: [],
      submitted_answers: null,
      results: null,
      score_percent: null,
      passed: null,
      started_at: new Date().toISOString(),
      expires_at: null,
      submitted_at: null
    });

    return {
      attemptId: attempt.id,
      topicId: topic.id,
      breadcrumb,
      passThreshold: env.microQuizPassThreshold,
      questions: formatQuizQuestionsForClient(questions),
      savedAnswers: [],
      aiGenerated: true
    };
  },

  async saveDraftAnswers(attempt, { answers }) {
    if (attempt.type !== 'micro_quiz') {
      throw new AppError(400, 'Lượt làm bài này không phải Kiểm tra nhanh');
    }
    if (attempt.submitted_at) {
      throw new AppError(400, 'Bài kiểm tra nhanh này đã được nộp trước đó', null, 'ALREADY_SUBMITTED');
    }

    // Merge incoming answers into existing draft_answers by questionId
    const mergedMap = new Map((attempt.draft_answers || []).map((a) => [String(a.questionId), a.answer]));
    for (const a of answers) {
      mergedMap.set(String(a.questionId), a.answer);
    }
    const merged = Array.from(mergedMap.entries()).map(([questionId, answer]) => ({ questionId, answer }));

    await db.updateOne('assessment_attempts', { id: attempt.id }, { draft_answers: merged });
    const answeredCount = merged.filter((a) => a.answer !== null && a.answer !== undefined && String(a.answer).trim() !== '').length;

    return {
      attemptId: attempt.id,
      answeredCount,
      totalQuestions: (attempt.questions_snapshot || []).length
    };
  },

  async submitMicroQuiz(attempt, userId, { answers }) {
    if (attempt.type !== 'micro_quiz') {
      throw new AppError(400, 'Lượt làm bài này không phải Kiểm tra nhanh');
    }
    if (attempt.submitted_at) {
      throw new AppError(400, 'Bài kiểm tra nhanh này đã được nộp trước đó', null, 'ALREADY_SUBMITTED');
    }

    const questions = attempt.questions_snapshot || [];
    const hasFillBlank = questions.some((q) => q.type === 'fill_blank');

    const graded = hasFillBlank
      ? await aiClient.gradeAssessment({
          assessmentType: 'micro_quiz',
          questions,
          userAnswers: answers
        })
      : gradeQuestionsLocally(questions, answers);

    const scorePercent = Number(graded.scorePercent ?? 0);
    const passed = scorePercent >= env.microQuizPassThreshold;
    const nowIso = new Date().toISOString();

    const answerMap = new Map(answers.map((a) => [String(a.questionId), a.answer]));
    const qMap = new Map(questions.map((q) => [String(q.id), q]));

    const results = (graded.gradedItems || []).map((item) => {
      const q = qMap.get(String(item.questionId));
      return {
        questionId: item.questionId,
        promptLaTeX: q?.promptLaTeX || '',
        userAnswer: answerMap.get(String(item.questionId)) ?? null,
        isCorrect: Boolean(item.isCorrect),
        correctAnswerLaTeX: q?.correctAnswerLaTeX || item.correctAnswerLaTeX || '',
        explanationLaTeX: item.explanationLaTeX || q?.explanationLaTeX || ''
      };
    });

    await db.updateOne(
      'assessment_attempts',
      { id: attempt.id },
      {
        submitted_answers: answers,
        results,
        score_percent: scorePercent,
        passed,
        submitted_at: nowIso
      }
    );

    const topic = await db.findOne('roadmap_topics', { id: attempt.topic_id });
    const course = await db.findOne('courses', { id: attempt.course_id });

    let topicStatus = topic?.status || 'in_progress';
    let autoRescheduledReview;
    let nextAction = { type: 'review_lesson', targetId: topic?.id };

    if (topic && course) {
      if (passed) {
        topicStatus = 'completed';
        await db.updateOne(
          'roadmap_topics',
          { id: topic.id },
          { status: 'completed', overdue: false, completed_at: nowIso }
        );

        const allTopics = await db.findMany('roadmap_topics', { course_id: course.id }, { orderBy: 'order_index', ascending: true });
        const visible = allTopics.filter((t) => !t.is_hidden);
        const chapterRemaining = visible.filter(
          (t) => t.chapter_id === topic.chapter_id && t.status !== 'completed' && t.status !== 'skipped'
        );

        if (chapterRemaining.length > 0) {
          nextAction = { type: 'next_topic', targetId: chapterRemaining[0].id };
        } else {
          const chapterCp = await db.findOne('checkpoints', {
            course_id: course.id,
            chapter_id: topic.chapter_id,
            type: 'chapter'
          });
          if (chapterCp) {
            nextAction = { type: 'chapter_checkpoint', targetId: chapterCp.id };
          } else {
            const nextAny = visible.find((t) => t.status !== 'completed' && t.status !== 'skipped');
            nextAction = nextAny
              ? { type: 'next_topic', targetId: nextAny.id }
              : { type: 'review_lesson', targetId: topic.id };
          }
        }
      } else {
        topicStatus = 'needs_review';
        const reviewSlot = await findEarliestReviewSlot({ course, userId, topic });
        await db.updateOne(
          'roadmap_topics',
          { id: topic.id },
          {
            status: 'needs_review',
            scheduled_date: reviewSlot.scheduledDate,
            overdue: false
          }
        );
        autoRescheduledReview = reviewSlot;
        nextAction = { type: 'review_lesson', targetId: topic.id };
      }
    }

    return {
      attemptId: attempt.id,
      scorePercent,
      passed,
      topicStatus,
      results: results.map(({ questionId, isCorrect, correctAnswerLaTeX, explanationLaTeX }) => ({
        questionId,
        isCorrect,
        correctAnswerLaTeX,
        explanationLaTeX
      })),
      ...(autoRescheduledReview ? { autoRescheduledReview } : {}),
      nextAction
    };
  },

  async getAttemptReview(attempt) {
    if (attempt.type !== 'micro_quiz') {
      throw new AppError(400, 'Lượt làm bài này không phải Kiểm tra nhanh');
    }
    return {
      attempt: {
        id: attempt.id,
        courseId: attempt.course_id,
        topicId: attempt.topic_id,
        type: attempt.type,
        title: attempt.title,
        scorePercent: attempt.score_percent !== null ? Number(attempt.score_percent) : null,
        passed: attempt.passed,
        startedAt: attempt.started_at,
        submittedAt: attempt.submitted_at
      },
      results: attempt.results || []
    };
  }
};
