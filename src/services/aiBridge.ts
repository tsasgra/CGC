import { GoogleGenAI, Type } from '@google/genai';
import type { CourseData, QuizItem } from '../types/study';
import type {
  EssayQuestion,
  RichTopic,
  WorkedExample,
} from '../data/miuCourses';
import { courseApi, getAccessToken } from './api';
import { parseSyllabusFileToCourse, parseSyllabusToCourse } from './gemini';

const GEMINI_MODEL =
  (import.meta.env.VITE_GEMINI_MODEL as string | undefined)?.trim() ||
  'gemini-3.5-flash-lite';
const GEMINI_PRO_MODEL =
  (import.meta.env.VITE_GEMINI_PRO_MODEL as string | undefined)?.trim() ||
  'gemini-3.5-flash';

function getDirectGeminiClient(): GoogleGenAI | null {
  const apiKey = (import.meta.env.VITE_GEMINI_API_KEY as string | undefined)?.trim();
  if (!apiKey) return null;
  return new GoogleGenAI({ apiKey });
}

/**
 * 1. Import & phân tích tài liệu thật (Courses / AddCourseModal):
 *    - Nếu có file PDF hoặc ảnh: gửi nội dung file trực tiếp (inlineData base64) cho Gemini Multimodal.
 *    - Nếu dán text: gửi Structured JSON cho Gemini.
 */
export async function importSyllabusLive(params: {
  rawText: string;
  file?: File | null;
  examDate: string;
  dailyMinutes: number;
}): Promise<{ course: CourseData; source: 'backend-ai' | 'gemini-direct' }> {
  if (
    params.file &&
    (params.file.type === 'application/pdf' ||
      params.file.name.toLowerCase().endsWith('.pdf') ||
      params.file.type.startsWith('image/'))
  ) {
    const parsed = await parseSyllabusFileToCourse(params.file);
    return { course: parsed, source: 'gemini-direct' };
  }

  const parsed = await parseSyllabusToCourse(params.rawText);
  return { course: parsed, source: 'gemini-direct' };
}

export interface LiveTopicContent {
  summary: string;
  keyPoints: string[];
  formulas: string[];
  example: WorkedExample;
  citations: string[];
  source: 'backend-rag' | 'gemini-live' | 'mock';
}

/**
 * 2. Lấy / sinh nội dung lý thuyết & ví dụ chuẩn LaTeX cho đúng chủ đề trên màn hình Học:
 *    - Ưu tiên Backend RAG (`cp1` AI Service) nếu có JWT
 *    - Kế tiếp: Gemini 3.5 Flash Lite sinh nội dung chuẩn LaTeX
 */
export async function fetchLiveTopicContent(
  courseTitle: string,
  topic: RichTopic
): Promise<LiveTopicContent> {
  if (getAccessToken()) {
    try {
      const { courses } = await courseApi.list();
      const matched = courses.find((c) =>
        c.title.toLowerCase().includes(courseTitle.toLowerCase().slice(0, 6))
      );
      if (matched) {
        const res = await fetch(
          `/api/roadmap/${encodeURIComponent(matched.id)}/topics/${encodeURIComponent(topic.id)}`,
          {
            credentials: 'include',
            headers: { Authorization: `Bearer ${getAccessToken()}` },
          }
        );
        if (res.ok) {
          const data = (await res.json()) as {
            summaryMarkdownLaTeX?: string;
            keyFormulasLaTeX?: string[];
            workedExamples?: Array<{
              problemLaTeX: string;
              stepsLaTeX: string[];
              finalAnswerLaTeX: string;
            }>;
            citations?: Array<{ fileName: string; pageNumber?: number | null }>;
          };
          if (data.summaryMarkdownLaTeX) {
            const firstEx = data.workedExamples?.[0];
            return {
              summary: data.summaryMarkdownLaTeX,
              keyPoints: topic.keyPoints,
              formulas:
                data.keyFormulasLaTeX && data.keyFormulasLaTeX.length > 0
                  ? data.keyFormulasLaTeX
                  : topic.formulas,
              example: firstEx
                ? {
                    problem: firstEx.problemLaTeX,
                    steps: firstEx.stepsLaTeX,
                    answer: firstEx.finalAnswerLaTeX,
                  }
                : topic.example,
              citations:
                data.citations?.map(
                  (c) => `${c.fileName}${c.pageNumber ? `, tr. ${c.pageNumber}` : ''}`
                ) ?? [topic.sourceCitation],
              source: 'backend-rag',
            };
          }
        }
      }
    } catch (err) {
      console.warn('[aiBridge] Backend RAG topic summary unavailable:', err);
    }
  }

  const ai = getDirectGeminiClient();
  if (ai) {
    try {
      const response = await ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: `Bạn là giảng viên Toán đại học HUST. Hãy tóm tắt chính xác bài học "${topic.title}" thuộc "${topic.chapterTitle}" môn "${courseTitle}" bằng tiếng Việt dễ hiểu.
Quy tắc LaTeX BẮT BUỘC:
- Mọi biểu thức toán học trong summary, keyPoints, example.problem, example.steps, example.answer PHẢI bọc bằng $...$ theo chuẩn KaTeX (ví dụ: $\\frac{3}{2}$, $\\lim_{x \\to 0} \\frac{\\sin x}{x} = 1$).
- Mảng formulas gồm 2 chuỗi LaTeX thuần (không cần dấu $).
Trả về JSON gồm: summary (2-3 câu), keyPoints (3 ý), formulas (2 công thức LaTeX), example ({problem, steps (3 bước), answer}).`,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              summary: { type: Type.STRING },
              keyPoints: { type: Type.ARRAY, items: { type: Type.STRING } },
              formulas: { type: Type.ARRAY, items: { type: Type.STRING } },
              example: {
                type: Type.OBJECT,
                properties: {
                  problem: { type: Type.STRING },
                  steps: { type: Type.ARRAY, items: { type: Type.STRING } },
                  answer: { type: Type.STRING },
                },
                required: ['problem', 'steps', 'answer'],
              },
            },
            required: ['summary', 'keyPoints', 'formulas', 'example'],
          },
        },
      });
      if (response.text) {
        const parsed = JSON.parse(response.text) as {
          summary: string;
          keyPoints: string[];
          formulas: string[];
          example: WorkedExample;
        };
        return {
          ...parsed,
          citations: [topic.sourceCitation],
          source: 'gemini-live',
        };
      }
    } catch (err) {
      console.warn('[aiBridge] Gemini topic content failed:', err);
    }
  }

  return {
    summary: topic.summary,
    keyPoints: topic.keyPoints,
    formulas: topic.formulas,
    example: topic.example,
    citations: [topic.sourceCitation],
    source: 'mock',
  };
}

/**
 * 3. Sinh 3 câu trắc nghiệm ghi nhớ nhanh bằng Gemini cho đúng chủ đề đang học.
 */
export async function generateLiveTopicQuickChecks(
  courseTitle: string,
  topic: RichTopic
): Promise<{ questions: QuizItem[]; source: 'gemini-live' | 'mock' }> {
  const ai = getDirectGeminiClient();
  if (ai) {
    try {
      const response = await ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: `Sinh đúng 3 câu trắc nghiệm ghi nhớ nhanh bằng tiếng Việt cho chủ đề "${topic.title}" (${topic.chapterTitle}, môn ${courseTitle}). Bám sát kiến thức: ${topic.summary}. BẮT BUỘC bọc mọi biểu thức toán bằng $...$ theo chuẩn LaTeX KaTeX. Trả về JSON mảng questions gồm id, question, options (4 đáp án), correctIndex (0..3), explanation.`,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              questions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    question: { type: Type.STRING },
                    options: { type: Type.ARRAY, items: { type: Type.STRING } },
                    correctIndex: { type: Type.NUMBER },
                    explanation: { type: Type.STRING },
                  },
                  required: ['id', 'question', 'options', 'correctIndex', 'explanation'],
                },
              },
            },
            required: ['questions'],
          },
        },
      });
      if (response.text) {
        const parsed = JSON.parse(response.text) as { questions: QuizItem[] };
        if (parsed.questions?.length > 0) {
          return { questions: parsed.questions, source: 'gemini-live' };
        }
      }
    } catch (err) {
      console.warn('[aiBridge] Gemini quick checks failed:', err);
    }
  }

  return { questions: topic.quickChecks, source: 'mock' };
}

/**
 * 4a. Sinh đề Trắc nghiệm AI động cho BẤT KỲ môn & chương nào từ Supabase.
 */
export async function generateLivePracticeMcq(params: {
  courseTitle: string;
  chapterTitles: string[];
  difficulty: 'basic' | 'medium' | 'hard';
  count: number;
}): Promise<QuizItem[] | null> {
  const ai = getDirectGeminiClient();
  if (!ai) return null;

  const chapterList =
    params.chapterTitles.length > 0
      ? params.chapterTitles.join(', ')
      : 'toàn bộ các chương trọng tâm';
  const diffVi =
    params.difficulty === 'basic'
      ? 'Cơ bản'
      : params.difficulty === 'hard'
        ? 'Nâng cao'
        : 'Trung bình';

  try {
    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: `Bạn là giảng viên HUST. Hãy tạo đúng ${params.count} câu hỏi trắc nghiệm môn "${params.courseTitle}", độ khó "${diffVi}", bám sát các chương: ${chapterList}. BẮT BUỘC bọc mọi công thức toán bằng $...$ theo chuẩn LaTeX KaTeX. Trả về JSON { questions: [{ id, question, options (4 lựa chọn), correctIndex (0..3), explanation }] }.`,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            questions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  question: { type: Type.STRING },
                  options: { type: Type.ARRAY, items: { type: Type.STRING } },
                  correctIndex: { type: Type.NUMBER },
                  explanation: { type: Type.STRING },
                },
                required: ['id', 'question', 'options', 'correctIndex', 'explanation'],
              },
            },
          },
          required: ['questions'],
        },
      },
    });
    if (response.text) {
      const parsed = JSON.parse(response.text) as { questions: QuizItem[] };
      if (parsed.questions?.length > 0) return parsed.questions;
    }
  } catch (err) {
    console.warn('[aiBridge] Gemini practice MCQ failed:', err);
  }
  return null;
}

/**
 * 4b. Sinh đề Tự luận AI động cho BẤT KỲ môn & chương nào từ Supabase.
 */
export async function generateLivePracticeEssays(params: {
  courseTitle: string;
  chapterTitles: string[];
}): Promise<EssayQuestion[] | null> {
  const ai = getDirectGeminiClient();
  if (!ai) return null;

  const chapterList =
    params.chapterTitles.length > 0
      ? params.chapterTitles.join(', ')
      : 'toàn bộ các chương trọng tâm';

  try {
    const response = await ai.models.generateContent({
      model: GEMINI_PRO_MODEL,
      contents: `Bạn là giảng viên HUST. Hãy sinh 2 bài tập tự luận chuẩn đề thi đại học môn "${params.courseTitle}" bám sát các chương: ${chapterList}. BẮT BUỘC bọc mọi công thức toán bằng $...$ theo chuẩn LaTeX KaTeX. Trả về JSON { essays: [{ id, chapterId, chapterTitle, title, points, prompt, solutionSteps (3-4 bước), rubric (3 dòng thang điểm) }] }.`,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            essays: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  chapterId: { type: Type.STRING },
                  chapterTitle: { type: Type.STRING },
                  title: { type: Type.STRING },
                  points: { type: Type.NUMBER },
                  prompt: { type: Type.STRING },
                  solutionSteps: { type: Type.ARRAY, items: { type: Type.STRING } },
                  rubric: { type: Type.ARRAY, items: { type: Type.STRING } },
                },
                required: [
                  'id',
                  'chapterId',
                  'chapterTitle',
                  'title',
                  'points',
                  'prompt',
                  'solutionSteps',
                  'rubric',
                ],
              },
            },
          },
          required: ['essays'],
        },
      },
    });
    if (response.text) {
      const parsed = JSON.parse(response.text) as { essays: EssayQuestion[] };
      if (parsed.essays?.length > 0) return parsed.essays;
    }
  } catch (err) {
    console.warn('[aiBridge] Gemini practice essays failed:', err);
  }
  return null;
}
