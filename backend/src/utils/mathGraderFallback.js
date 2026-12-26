/**
 * Deterministic grading helper for MCQ, True/False, and normalized mathematical fill-in-the-blank answers.
 * Used directly for fast MCQ/True-False grading and as a fallback when AI Service (SymPy) is offline.
 */

export function normalizeMathText(raw) {
  if (raw === null || raw === undefined) return '';
  return String(raw)
    .trim()
    .replace(/^\$+|\$+$/g, '')
    .replace(/\\left|\\right/g, '')
    .replace(/\\,|\\;|\\:|\\!/g, '')
    .replace(/\s+/g, '')
    .replace(/−|–|—/g, '-')
    .replace(/,/g, '.')
    .toLowerCase();
}

export function isAnswerCorrect(question, userAnswer) {
  if (userAnswer === null || userAnswer === undefined || String(userAnswer).trim() === '') {
    return false;
  }

  const expected = question.correctAnswerLaTeX ?? question.correctAnswer ?? '';
  const normUser = normalizeMathText(userAnswer);
  const normExpected = normalizeMathText(expected);

  if (!normExpected) return false;
  if (normUser === normExpected) return true;

  // Support selecting option by letter ("A", "B", "C", "D") or 0-based index for MCQ
  if (question.type === 'mcq' && Array.isArray(question.optionsLaTeX)) {
    const upper = String(userAnswer).trim().toUpperCase();
    const letterIdx = ['A', 'B', 'C', 'D', 'E', 'F'].indexOf(upper);
    if (letterIdx >= 0 && letterIdx < question.optionsLaTeX.length) {
      return normalizeMathText(question.optionsLaTeX[letterIdx]) === normExpected;
    }
    const numIdx = Number(userAnswer);
    if (Number.isInteger(numIdx) && numIdx >= 0 && numIdx < question.optionsLaTeX.length) {
      return normalizeMathText(question.optionsLaTeX[numIdx]) === normExpected;
    }
  }

  // Support true/false boolean or English/Vietnamese equivalents
  if (question.type === 'true_false') {
    const truthy = new Set(['true', 'đúng', 'dung', 'yes', '1', 'a']);
    const falsy = new Set(['false', 'sai', 'no', '0', 'b']);
    if (truthy.has(normExpected) && truthy.has(normUser)) return true;
    if (falsy.has(normExpected) && falsy.has(normUser)) return true;
  }

  // Basic commutative sum check for fill_blank (e.g., "a+b" == "b+a")
  if (question.type === 'fill_blank') {
    const splitSum = (expr) =>
      expr.includes('+') && !expr.includes('-') && !expr.includes('(')
        ? expr.split('+').sort().join('+')
        : expr;
    if (splitSum(normUser) === splitSum(normExpected)) return true;

    const numUser = Number(normUser);
    const numExpected = Number(normExpected);
    if (Number.isFinite(numUser) && Number.isFinite(numExpected)) {
      return Math.abs(numUser - numExpected) < 1e-6;
    }
  }

  return false;
}

export function gradeQuestionsLocally(questions, userAnswers, topicMetadata = []) {
  const answerMap = new Map(
    (userAnswers || []).map((a) => [String(a.questionId), a.answer])
  );

  let correctCount = 0;
  const weakTopicIdSet = new Set();
  const chapterStats = new Map();
  const metaMap = new Map((topicMetadata || []).map((m) => [String(m.topicId), m]));

  const gradedItems = (questions || []).map((q) => {
    const userAns = answerMap.get(String(q.id));
    const isCorrect = isAnswerCorrect(q, userAns);
    if (isCorrect) correctCount += 1;
    else if (q.topicId) weakTopicIdSet.add(String(q.topicId));

    const chapterId = q.chapterId || metaMap.get(String(q.topicId))?.chapterId || null;
    if (chapterId) {
      if (!chapterStats.has(chapterId)) {
        chapterStats.set(chapterId, { chapterId, total: 0, correct: 0, weakTopics: new Set() });
      }
      const stat = chapterStats.get(chapterId);
      stat.total += 1;
      if (isCorrect) stat.correct += 1;
      else if (q.topicId) stat.weakTopics.add(String(q.topicId));
    }

    return {
      questionId: q.id,
      topicId: q.topicId || null,
      userAnswer: userAns ?? null,
      isCorrect,
      correctAnswerLaTeX: q.correctAnswerLaTeX,
      explanationLaTeX: q.explanationLaTeX || 'Xem lại định nghĩa và công thức trọng tâm của chủ đề này.',
      sourceCitation: q.sourceCitation || null
    };
  });

  const total = questions.length || 1;
  const scorePercent = Math.round((correctCount / total) * 100);

  // Readiness Score weights exam-focus topics slightly higher (1.25x)
  let weightedTotal = 0;
  let weightedCorrect = 0;
  for (const item of gradedItems) {
    const meta = metaMap.get(String(item.topicId));
    const w = meta?.isExamFocus ? 1.25 : 1.0;
    weightedTotal += w;
    if (item.isCorrect) weightedCorrect += w;
  }
  const readinessScore = weightedTotal > 0 ? Math.round((weightedCorrect / weightedTotal) * 100) : scorePercent;

  const gapReportByChapter = Array.from(chapterStats.values()).map((st) => {
    const masteryPercent = st.total > 0 ? Math.round((st.correct / st.total) * 100) : 0;
    const weakTopics = Array.from(st.weakTopics);
    return {
      chapterId: st.chapterId,
      masteryPercent,
      weakTopics,
      recommendationLaTeX:
        masteryPercent >= 80
          ? 'Bạn đã nắm vững chương này, chỉ cần ôn lướt lại các công thức trọng tâm.'
          : 'Cần ưu tiên ôn lại các chủ đề làm sai và làm lại bài kiểm tra nhanh trước khi thi.'
    };
  });

  return {
    scorePercent,
    readinessScore,
    gradedItems,
    weakTopicIds: Array.from(weakTopicIdSet),
    gapReportByChapter,
    aiGenerated: true
  };
}
