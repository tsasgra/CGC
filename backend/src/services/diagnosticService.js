import { db } from '../libs/db.js';
import { aiClient } from '../libs/aiClient.js';
import { AppError } from '../utils/errorHandler.js';
import { materializeSyllabus } from './roadmapService.js';

function stripAnswers(questions) {
  return (questions || []).map((q) => ({
    id: q.id,
    topicId: q.topicId,
    type: q.type,
    promptLaTeX: q.promptLaTeX,
    ...(q.optionsLaTeX ? { optionsLaTeX: q.optionsLaTeX } : {}),
    ...(q.hintLaTeX ? { hintLaTeX: q.hintLaTeX } : {})
  }));
}

export const diagnosticService = {
  async suggestKnown(course, { priorKnowledgeNote }) {
    if (!course.syllabus_tree || !course.syllabus_tree.chapters?.length) {
      throw new AppError(400, 'Khóa học chưa có cây kiến thức để đối chiếu');
    }
    return aiClient.parsePriorKnowledge({
      priorKnowledgeNote,
      syllabusTree: course.syllabus_tree
    });
  },

  async startDiagnostic(course, userId, { knownTopicIds = [], knownChapterIds = [] }) {
    if (!course.syllabus_tree || !course.syllabus_tree.chapters?.length) {
      throw new AppError(400, 'Khóa học chưa có cây kiến thức');
    }

    const topics = await materializeSyllabus(course);
    const knownChSet = new Set(knownChapterIds);
    const knownTopicSet = new Set(knownTopicIds);

    // Validate every explicitly passed knownTopicId belongs to this course
    const validLookup = new Set();
    for (const t of topics) {
      validLookup.add(t.id);
      validLookup.add(t.syllabus_topic_key);
      validLookup.add(t.topic_code);
    }
    for (const id of knownTopicIds) {
      if (!validLookup.has(id)) {
        throw new AppError(400, `Topic "${id}" không thuộc khóa học này`, null, 'INVALID_TOPIC_ID');
      }
    }

    const matchedTopics = topics.filter(
      (t) =>
        knownChSet.has(t.chapter_id) ||
        knownChSet.has(t.chapter_code) ||
        knownTopicSet.has(t.id) ||
        knownTopicSet.has(t.syllabus_topic_key) ||
        knownTopicSet.has(t.topic_code)
    );

    if (matchedTopics.length === 0) {
      return { skipped: true };
    }

    const onboarding = await db.findOne('onboarding_profiles', { user_id: userId });
    const aiRes = await aiClient.generateDiagnostic({
      userId,
      courseId: course.id,
      baseCourseId: course.base_course_id || undefined,
      knownTopics: matchedTopics.map((t) => ({
        topicId: t.id,
        title: t.title,
        sourceRefs: t.source_refs || []
      })),
      learnerType: onboarding?.learner_type || 'student_year_1',
      goalLevel: onboarding?.goal_level || 'good',
      questionsPerTopic: 1
    });

    const attempt = await db.insert('assessment_attempts', {
      user_id: userId,
      course_id: course.id,
      topic_id: null,
      checkpoint_id: null,
      type: 'diagnostic',
      title: `Kiểm tra đầu vào · ${course.title}`,
      questions_snapshot: aiRes.questions || [],
      draft_answers: [],
      submitted_answers: null,
      results: null,
      topic_evaluations: null,
      score_percent: null,
      passed: null,
      started_at: new Date().toISOString(),
      expires_at: null,
      submitted_at: null
    });

    return {
      skipped: false,
      diagnosticId: attempt.id,
      questions: stripAnswers(aiRes.questions),
      aiGenerated: true
    };
  },

  async getLatestDiagnostic(course, userId) {
    const list = await db.findMany(
      'assessment_attempts',
      { user_id: userId, course_id: course.id, type: 'diagnostic' },
      { orderBy: 'created_at', ascending: false, limit: 1 }
    );
    const attempt = list[0];
    if (!attempt) {
      throw new AppError(404, 'Chưa khởi tạo bài kiểm tra chẩn đoán cho khóa học này', null, 'DIAGNOSTIC_NOT_FOUND');
    }

    return {
      diagnosticId: attempt.id,
      status: attempt.submitted_at ? 'completed' : 'in_progress',
      questions: stripAnswers(attempt.questions_snapshot),
      ...(attempt.submitted_at ? { evaluations: attempt.topic_evaluations || [] } : {})
    };
  },

  async submitDiagnostic(course, userId, { diagnosticId, answers }) {
    const attempt = await db.findOne('assessment_attempts', {
      id: diagnosticId,
      course_id: course.id,
      user_id: userId,
      type: 'diagnostic'
    });
    if (!attempt) {
      throw new AppError(404, 'Không tìm thấy bài kiểm tra chẩn đoán', null, 'DIAGNOSTIC_NOT_FOUND');
    }
    if (attempt.submitted_at) {
      throw new AppError(400, 'Bài kiểm tra chẩn đoán này đã được nộp trước đó', null, 'ALREADY_SUBMITTED');
    }
    if (!answers || answers.length === 0) {
      throw new AppError(400, 'Thiếu danh sách câu trả lời');
    }

    const aiEval = await aiClient.evaluateDiagnostic({
      userId,
      courseId: course.id,
      questions: attempt.questions_snapshot,
      userAnswers: answers
    });

    const nowIso = new Date().toISOString();
    const evaluations = aiEval.topicEvaluations || [];

    for (const ev of evaluations) {
      const topic = await db.findOne('roadmap_topics', { id: ev.topicId, course_id: course.id });
      if (!topic) continue;

      if (ev.classification === 'strong') {
        await db.updateOne(
          'roadmap_topics',
          { id: topic.id },
          { status: 'completed', overdue: false, completed_at: nowIso, diagnostic_note: null }
        );
      } else if (ev.classification === 'has_gap') {
        await db.updateOne(
          'roadmap_topics',
          { id: topic.id },
          { status: 'pending', diagnostic_note: ev.gapSummaryLaTeX || 'Cần ôn lại phần kiến thức còn hổng.' }
        );
      } else {
        await db.updateOne('roadmap_topics', { id: topic.id }, { status: 'pending' });
      }
    }

    await db.updateOne(
      'assessment_attempts',
      { id: attempt.id },
      {
        submitted_answers: answers,
        topic_evaluations: evaluations,
        score_percent: aiEval.overallScore,
        submitted_at: nowIso
      }
    );

    return {
      overallScore: aiEval.overallScore,
      topicEvaluations: evaluations
    };
  }
};
