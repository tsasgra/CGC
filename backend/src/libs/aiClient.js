import axios from 'axios';
import crypto from 'node:crypto';
import { env } from '../config/env.js';
import { AppError } from '../utils/errorHandler.js';
import { gradeQuestionsLocally } from '../utils/mathGraderFallback.js';

const http = axios.create({
  baseURL: env.aiServiceUrl,
  timeout: 45000,
  headers: {
    'Content-Type': 'application/json',
    'x-internal-api-key': env.internalApiKey
  }
});

function formatAiErrorDetail(detail) {
  if (!detail) return null;
  if (typeof detail === 'string') return detail;
  if (Array.isArray(detail)) {
    return detail
      .map((item) => {
        if (typeof item === 'string') return item;
        const loc = Array.isArray(item?.loc) ? item.loc.join('.') : '';
        return loc ? `${loc}: ${item?.msg || JSON.stringify(item)}` : item?.msg || JSON.stringify(item);
      })
      .join('; ');
  }
  if (typeof detail === 'object') {
    return detail.message || JSON.stringify(detail);
  }
  return String(detail);
}

async function callAi(method, url, data, fallbackFn, options = {}) {
  try {
    const res = await http.request({
      method,
      url,
      data,
      timeout: options.timeout || 45000
    });
    return res.data;
  } catch (err) {
    if (err.response && err.response.status >= 400 && err.response.status < 500 && err.response.status !== 404) {
      const errMsg =
        formatAiErrorDetail(err.response.data?.detail) ||
        formatAiErrorDetail(err.response.data?.message) ||
        'AI Service từ chối yêu cầu';
      throw new AppError(
        err.response.status === 429 ? 429 : 502,
        errMsg,
        null,
        'AI_SERVICE_ERROR'
      );
    }
    if (env.aiMockFallback && typeof fallbackFn === 'function') {
      return fallbackFn();
    }
    throw new AppError(502, 'Không thể kết nối tới AI Service', null, 'AI_SERVICE_UNAVAILABLE');
  }
}

export const aiClient = {
  async healthCheck() {
    return callAi(
      'GET',
      '/ai/rag/health',
      undefined,
      () => ({
        status: 'degraded',
        geminiReady: false,
        vectorDbReady: false,
        workerQueueDepth: 0,
        mode: 'mock_fallback'
      }),
      { timeout: 10000 }
    );
  },

  async classifyDocumentRole({ fileUrl, mimeType, fileName }) {
    return callAi('POST', '/ai/documents/classify-role', { fileUrl, mimeType, fileName }, () => {
      const lower = String(fileName || '').toLowerCase();
      if (mimeType === 'application/json' || lower.endsWith('.json')) {
        return { detectedRole: 'syllabus_json', confidence: 0.99, reason: 'JSON syllabus structure' };
      }
      if (lower.includes('de-cuong') || lower.includes('decuong') || lower.includes('exam') || lower.includes('de-thi') || lower.includes('outline')) {
        return { detectedRole: 'exam_outline', confidence: 0.9, reason: 'Matched exam outline filename pattern' };
      }
      return { detectedRole: 'supplementary', confidence: 0.85, reason: 'Default supplementary study document' };
    });
  },

  async ingestDocument(payload) {
    return callAi('POST', '/ai/documents/ingest', payload, () => ({
      accepted: true,
      jobId: payload.jobId,
      _mockFallback: true
    }));
  },

  async deleteDocumentVectors({ userId, courseId, documentId }) {
    return callAi('POST', '/ai/documents/vectors/delete', { userId, courseId, documentId }, () => ({
      deletedChunkCount: 0
    }));
  },

  async mergeSyllabus(payload) {
    return callAi(
      'POST',
      '/ai/syllabus/merge',
      payload,
      () => {
        const tree = structuredClone(payload.baseSyllabusTree || { chapters: [] });
        const docs = payload.privateDocuments || [];
        const examDocs = docs.filter((d) => d.fileRole === 'exam_outline');
        const examFocusTopicIds = [];
        let enrichedTopicsCount = 0;

        if (tree.chapters?.length) {
          const firstCh = tree.chapters[0];
          if (firstCh.topics?.length && docs.length) {
            firstCh.topics[0].sourceRefs = [
              ...(firstCh.topics[0].sourceRefs || []),
              {
                sourceLabel: `${docs[0].fileName}, trang 1`,
                fileName: docs[0].fileName,
                pageNumber: 1,
                scope: 'private'
              }
            ];
            enrichedTopicsCount += 1;
          }
          if (examDocs.length) {
            for (const ch of tree.chapters) {
              for (const t of ch.topics || []) {
                if (t.isExamFocus) examFocusTopicIds.push(t.id);
              }
            }
            if (!examFocusTopicIds.length && firstCh.topics?.[0]) {
              firstCh.topics[0].isExamFocus = true;
              examFocusTopicIds.push(firstCh.topics[0].id);
            }
          }
        }

        return {
          mergedSyllabusTree: tree,
          diffSummary: {
            enrichedTopicsCount,
            newTopicsCount: 0,
            examFocusTopicIds,
            suggestedHiddenTopicIds: []
          },
          aiGenerated: true
        };
      },
      { timeout: 90000 }
    );
  },

  async buildSyllabusFromScratch(payload) {
    return callAi(
      'POST',
      '/ai/syllabus/build-from-scratch',
      payload,
      () => {
        const docName = payload.privateDocuments?.[0]?.fileName || 'tai-lieu-rieng.pdf';
        return {
          syllabusTree: {
            chapters: [
              {
                id: 'priv-ch1',
                code: '1',
                title: `Chương 1. Tổng quan ${payload.courseTitle || 'môn học'}`,
                order: 1,
                totalEstimatedMinutes: 75,
                topics: [
                  {
                    id: 'priv-1.1',
                    code: '1.1',
                    title: 'Khái niệm cơ bản và định nghĩa trọng tâm',
                    estimatedMinutes: 35,
                    prerequisites: [],
                    isExamFocus: true,
                    sourcePages: [1, 2],
                    sourceRefs: [{ sourceLabel: `${docName}, trang 1`, fileName: docName, pageNumber: 1, scope: 'private' }]
                  },
                  {
                    id: 'priv-1.2',
                    code: '1.2',
                    title: 'Phương pháp giải bài tập trọng tâm',
                    estimatedMinutes: 40,
                    prerequisites: ['priv-1.1'],
                    isExamFocus: true,
                    sourcePages: [3, 4],
                    sourceRefs: [{ sourceLabel: `${docName}, trang 3`, fileName: docName, pageNumber: 3, scope: 'private' }]
                  }
                ]
              }
            ]
          },
          aiGenerated: true
        };
      },
      { timeout: 90000 }
    );
  },

  async parsePriorKnowledge({ priorKnowledgeNote, syllabusTree }) {
    return callAi('POST', '/ai/diagnostic/parse-prior-knowledge', { priorKnowledgeNote, syllabusTree }, () => {
      const note = String(priorKnowledgeNote || '').toLowerCase();
      const matches = [];
      for (const ch of syllabusTree?.chapters || []) {
        for (const t of ch.topics || []) {
          const words = String(t.title || '')
            .toLowerCase()
            .split(/\s+/)
            .filter((w) => w.length >= 3);
          const matchedWord = words.find((w) => note.includes(w));
          if (matchedWord || note.includes(String(ch.title || '').toLowerCase())) {
            matches.push({
              topicId: t.id,
              confidence: 0.82,
              matchedPhrase: matchedWord || ch.title
            });
          }
        }
      }
      return {
        suggestedTopicIds: matches.map((m) => m.topicId),
        matches
      };
    });
  },

  async generateDiagnostic(payload) {
    return callAi(
      'POST',
      '/ai/diagnostic/generate',
      payload,
      () => {
        const perTopic = payload.questionsPerTopic || 1;
        const questions = [];
        for (const topic of payload.knownTopics || []) {
          for (let i = 0; i < perTopic; i += 1) {
            questions.push({
              id: crypto.randomUUID(),
              topicId: topic.topicId,
              type: 'mcq',
              promptLaTeX: `Kiểm tra nhanh kiến thức nền về **${topic.title}**: Phát biểu nào sau đây đúng?`,
              optionsLaTeX: [
                `Áp dụng đúng định nghĩa chuẩn của ${topic.title}`,
                'Bỏ qua điều kiện xác định của bài toán',
                'Không cần kiểm tra giả thiết định lý',
                'Mọi biểu thức đều luôn hội tụ'
              ],
              hintLaTeX: `Nhớ lại định nghĩa và điều kiện áp dụng trong ${topic.title}.`,
              correctAnswerLaTeX: `Áp dụng đúng định nghĩa chuẩn của ${topic.title}`,
              explanationLaTeX: `Cần kiểm tra đầy đủ điều kiện và định nghĩa của **${topic.title}**.`,
              sourceCitation: topic.sourceRefs?.[0] || { fileName: 'tailieu.pdf', pageNumber: 1 }
            });
          }
        }
        return { questions, aiGenerated: true };
      },
      { timeout: 90000 }
    );
  },

  async evaluateDiagnostic(payload) {
    return callAi('POST', '/ai/diagnostic/evaluate', payload, () => {
      const graded = gradeQuestionsLocally(payload.questions, payload.userAnswers);
      const byTopic = new Map();
      for (const item of graded.gradedItems) {
        if (!item.topicId) continue;
        if (!byTopic.has(item.topicId)) {
          byTopic.set(item.topicId, { total: 0, correct: 0, citations: [] });
        }
        const entry = byTopic.get(item.topicId);
        entry.total += 1;
        if (item.isCorrect) entry.correct += 1;
        if (item.sourceCitation) entry.citations.push(item.sourceCitation);
      }

      const topicEvaluations = Array.from(byTopic.entries()).map(([topicId, st]) => {
        const scorePercent = Math.round((st.correct / (st.total || 1)) * 100);
        let classification = 'unknown';
        if (scorePercent >= 80) classification = 'strong';
        else if (scorePercent >= 40) classification = 'has_gap';
        return {
          topicId,
          classification,
          scorePercent,
          gapSummaryLaTeX:
            classification === 'strong'
              ? null
              : 'Cần củng cố lại công thức trọng tâm và ví dụ minh họa của chủ đề này.',
          referSources: st.citations.map((c) => ({
            fileName: c.fileName || 'tailieu.pdf',
            pageNumber: c.pageNumber || 1
          }))
        };
      });

      return {
        overallScore: graded.scorePercent,
        topicEvaluations,
        aiGenerated: true
      };
    });
  },

  async generateTopicSummary(payload) {
    return callAi('POST', '/ai/content/topic-summary', payload, () => ({
      summaryMarkdownLaTeX: `Tóm tắt kiến thức trọng tâm cho chủ đề **${payload.topicTitle}**. Hãy nắm vững định nghĩa, điều kiện áp dụng và luyện tập ít nhất 2 bài tập mẫu để đạt mục tiêu \`${payload.goalLevel || 'good'}\`.`,
      keyFormulasLaTeX: ['f\'(x) = \\lim_{h \\to 0} \\frac{f(x+h) - f(x)}{h}'],
      workedExamples: [
        {
          problemLaTeX: `Ví dụ minh họa cho chủ đề **${payload.topicTitle}**.`,
          stepsLaTeX: [
            'Bước 1: Xác định dạng bài và các giả thiết đã cho.',
            'Bước 2: Áp dụng trực tiếp công thức trọng tâm và rút gọn kết quả.'
          ],
          finalAnswerLaTeX: 'Đối chiếu kết quả với điều kiện bài toán.'
        }
      ],
      commonMistakesLaTeX: ['Quên kiểm tra điều kiện xác định hoặc sai dấu khi biến đổi.'],
      citations: (payload.sourceRefs && payload.sourceRefs.length > 0)
        ? payload.sourceRefs.map((ref) => ({
            sourceLabel: ref.sourceLabel || `${ref.fileName || 'Tài liệu'}, trang ${ref.pageNumber || 1}`,
            fileName: ref.fileName || 'tailieu.pdf',
            pageNumber: ref.pageNumber || 1,
            scope: ref.scope || 'shared',
            excerpt: `Nội dung tham chiếu cho ${payload.topicTitle}.`
          }))
        : [
            {
              sourceLabel: 'Tài liệu môn học, trang 1',
              fileName: 'tailieu.pdf',
              pageNumber: 1,
              scope: 'shared',
              excerpt: `Tài liệu gốc cho chủ đề ${payload.topicTitle}.`
            }
          ],
      aiGenerated: true
    }));
  },

  async askTopicQA(payload) {
    return callAi('POST', '/ai/content/topic-qa', payload, () => {
      const q = String(payload.question || '').trim();
      const offTopicKeywords = ['thời tiết', 'bóng đá', 'nấu ăn', 'chứng khoán'];
      const isOffTopic = offTopicKeywords.some((k) => q.toLowerCase().includes(k));
      if (isOffTopic) {
        return {
          answerMarkdownLaTeX: `Câu hỏi này nằm ngoài phạm vi chủ đề **${payload.topicTitle}**. Bạn hãy đặt câu hỏi liên quan trực tiếp đến lý thuyết hoặc bài tập của chủ đề này nhé!`,
          citations: [],
          isOffTopic: true,
          aiGenerated: true
        };
      }
      return {
        answerMarkdownLaTeX: `Liên quan đến **${payload.topicTitle}**: để giải quyết câu hỏi *"${q}"*, hãy áp dụng định nghĩa chuẩn và tách từng bước biến đổi tương đương theo công thức trong khung công thức trọng tâm.`,
        citations: [
          {
            sourceLabel: `${payload.topicTitle} · Tài liệu học`,
            fileName: 'tailieu.pdf',
            pageNumber: 1,
            scope: 'shared'
          }
        ],
        isOffTopic: false,
        aiGenerated: true
      };
    });
  },

  async generateMicroQuiz(payload) {
    return callAi(
      'POST',
      '/ai/assessments/micro-quiz/generate',
      payload,
      () => {
        const count = Math.min(15, Math.max(3, payload.questionCount || 10));
        const questions = [];
        for (let i = 1; i <= count; i += 1) {
          questions.push({
            id: crypto.randomUUID(),
            questionHash: crypto.createHash('sha1').update(`${payload.topicId}-${i}-${Date.now()}`).digest('hex').slice(0, 12),
            type: i === count ? 'true_false' : 'mcq',
            promptLaTeX:
              i === count
                ? `Nhận định về **${payload.topicTitle}**: Điều kiện xác định luôn cần được kiểm tra trước khi biến đổi.`
                : `Câu ${i} (${payload.topicTitle}): Bước giải đúng đầu tiên khi áp dụng công thức của chủ đề là gì?`,
            optionsLaTeX:
              i === count
                ? ['Đúng', 'Sai']
                : [
                    `Xác định đúng giả thiết và công thức của ${payload.topicTitle}`,
                    'Thay số tùy ý không cần kiểm tra điều kiện',
                    'Bỏ qua dấu của biểu thức trung gian',
                    'Đoán kết quả không cần lập luận'
                  ],
            hintLaTeX: 'Hãy xem lại khung Công thức trọng tâm và Ví dụ minh họa trong bài học.',
            correctAnswerLaTeX:
              i === count ? 'Đúng' : `Xác định đúng giả thiết và công thức của ${payload.topicTitle}`,
            explanationLaTeX: `Theo lý thuyết **${payload.topicTitle}**, luôn phải xác định đúng điều kiện và áp dụng công thức chuẩn.`,
            sourceCitation: {
              sourceLabel: `${payload.topicTitle} · Tài liệu mẫu`,
              fileName: 'tailieu.pdf',
              pageNumber: 1
            }
          });
        }
        return { questions, aiGenerated: true };
      },
      { timeout: 90000 }
    );
  },

  async generateCheckpoint(payload) {
    return callAi(
      'POST',
      '/ai/assessments/checkpoint/generate',
      payload,
      () => {
        const questions = [];
        const targetCount = Math.max(3, payload.questionCount || 10);
        const allTopics = [];
        for (const cw of payload.chapterWeights || []) {
          for (const t of cw.topics || []) {
            if (!payload.includeSkippedTopics && t.isSkipped) continue;
            allTopics.push({ ...t, chapterId: cw.chapterId });
          }
        }
        const pool = allTopics.length ? allTopics : [{ topicId: 'default', chapterId: 'ch1', title: 'Tổng hợp' }];
        for (let i = 0; i < targetCount; i += 1) {
          const t = pool[i % pool.length];
          questions.push({
            id: crypto.randomUUID(),
            chapterId: t.chapterId,
            topicId: t.topicId,
            type: 'mcq',
            promptLaTeX: `[Câu ${i + 1}] Kiểm tra tổng hợp **${t.title}**: Lựa chọn phương án chính xác nhất.`,
            optionsLaTeX: [
              `Áp dụng chuẩn công thức trọng tâm của ${t.title}`,
              'Áp dụng sai điều kiện hội tụ / khả vi',
              'Nhầm dấu trong bước biến đổi',
              'Thiếu hệ số hằng số'
            ],
            hintLaTeX: payload.checkpointType === 'final' ? undefined : `Ôn lại phần công thức chính của ${t.title}.`,
            correctAnswerLaTeX: `Áp dụng chuẩn công thức trọng tâm của ${t.title}`,
            explanationLaTeX: `Câu hỏi kiểm tra trực tiếp kỹ năng cốt lõi của chủ đề **${t.title}**.`,
            sourceCitation: {
              sourceLabel: `${t.title} · Tài liệu mẫu`,
              fileName: 'tailieu.pdf',
              pageNumber: 1
            }
          });
        }
        return { questions, aiGenerated: true };
      },
      { timeout: 90000 }
    );
  },

  async gradeAssessment(payload) {
    return callAi('POST', '/ai/assessments/grade', payload, () =>
      gradeQuestionsLocally(payload.questions, payload.userAnswers, payload.topicMetadata)
    );
  }
};
