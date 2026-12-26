import type { CourseData } from '../types/study';

export type GeminiTier = 'lite' | 'pro';

export async function callGeminiProxy(params: {
  tier?: GeminiTier;
  contents: unknown;
  config?: Record<string, unknown>;
}): Promise<string> {
  const res = await fetch('/api/gemini', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      tier: params.tier ?? 'lite',
      contents: params.contents,
      config: params.config,
    }),
  });

  const payload = (await res.json().catch(() => ({}))) as { text?: string; error?: string };
  if (!res.ok) {
    throw new Error(payload.error || `Không thể gọi AI (${res.status}).`);
  }
  return payload.text || '';
}

function normalizeCourseData(parsed: CourseData): CourseData {
  return {
    ...parsed,
    id: parsed.id || `ai-course-${Date.now()}`,
    aiGenerated: true,
    chapters: (parsed.chapters ?? []).map((chapter, cIdx) => {
      const chapterId = chapter.id || `ai-ch-${cIdx + 1}`;
      return {
        ...chapter,
        id: chapterId,
        lessons: (chapter.lessons ?? []).map((lesson, lIdx) => {
          const cleanTitle = (lesson.title || '').replace(/^Bài\s+\d+\s*[:.-]\s*/i, '').trim();
          return {
            ...lesson,
            id: lesson.id || `${chapterId}-l${lIdx + 1}`,
            chapterId,
            chapterTitle: lesson.chapterTitle || chapter.title,
            title: cleanTitle || lesson.title || `Mục ${cIdx + 1}.${lIdx + 1}`,
            baseMinutes: Number(lesson.baseMinutes) || 35,
            keyPoints: lesson.keyPoints ?? [],
            quizzes: lesson.quizzes ?? [],
          };
        }),
      };
    }),
  };
}

const COURSE_RESPONSE_SCHEMA = {
  type: 'OBJECT',
  properties: {
    id: { type: 'STRING' },
    title: { type: 'STRING' },
    description: { type: 'STRING' },
    chapters: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          id: { type: 'STRING' },
          title: { type: 'STRING' },
          lessons: {
            type: 'ARRAY',
            items: {
              type: 'OBJECT',
              properties: {
                id: { type: 'STRING' },
                chapterId: { type: 'STRING' },
                chapterTitle: { type: 'STRING' },
                title: { type: 'STRING' },
                baseMinutes: { type: 'NUMBER' },
                keyPoints: {
                  type: 'ARRAY',
                  items: { type: 'STRING' },
                },
                quizzes: {
                  type: 'ARRAY',
                  items: {
                    type: 'OBJECT',
                    properties: {
                      id: { type: 'STRING' },
                      question: { type: 'STRING' },
                      options: {
                        type: 'ARRAY',
                        items: { type: 'STRING' },
                      },
                      correctIndex: { type: 'NUMBER' },
                      explanation: { type: 'STRING' },
                    },
                    required: ['id', 'question', 'options', 'correctIndex', 'explanation'],
                  },
                },
              },
              required: [
                'id',
                'chapterId',
                'chapterTitle',
                'title',
                'baseMinutes',
                'keyPoints',
                'quizzes',
              ],
            },
          },
        },
        required: ['id', 'title', 'lessons'],
      },
    },
  },
  required: ['id', 'title', 'chapters'],
};

async function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || '');
      const commaIdx = result.indexOf(',');
      resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result);
    };
    reader.onerror = () => reject(new Error('Không thể đọc nội dung tệp tải lên.'));
    reader.readAsDataURL(file);
  });
}

/**
 * Đọc trực tiếp nội dung tệp PDF / Ảnh tài liệu bằng Gemini Multimodal qua server proxy `/api/gemini`.
 */
export async function parseSyllabusFileToCourse(file: File): Promise<CourseData> {
  const base64Data = await fileToBase64(file);
  const mimeType =
    file.type ||
    (file.name.toLowerCase().endsWith('.pdf') ? 'application/pdf' : 'image/png');

  const prompt = `Bạn là trợ lý học thuật HUST. Hãy ĐỌC KỸ nội dung thực tế trong tệp tài liệu đính kèm (tên file: "${file.name}") và trích xuất cấu trúc học tập JSON bằng tiếng Việt.
Yêu cầu BẮT BUỘC:
- Đặt "title" là tên môn học / chuyên đề rõ ràng bằng tiếng Việt (KHÔNG giữ nguyên tên file rác có dấu gạch dưới).
- Chia thành các phần/chương (chapters) đúng theo mục lục và tiêu đề THẬT trong tài liệu (ví dụ: "Phần 1: Đạo hàm và vi phân", "Phần 2: Quy tắc L'Hôpital & Taylor"...).
- Trong mỗi chương, liệt kê đúng các mục kiến thức cụ thể (lessons, 2–4 mục/chương). TUYỆT ĐỐI KHÔNG đặt tên chung chung kiểu "Bài 1: Khái niệm cơ bản", "Phân tích mô hình chính", "Chiến lược đạt điểm cao", và KHÔNG lặp tiền tố "Bài 1:".
- Mỗi mục gồm baseMinutes (25–50 phút), 3 gạch đầu dòng lý thuyết cốt lõi (keyPoints, công thức bọc trong $...$) và 1–2 câu quiz trắc nghiệm chuẩn nội dung tài liệu.`;

  const text = await callGeminiProxy({
    tier: 'lite',
    contents: [
      {
        role: 'user',
        parts: [
          {
            inlineData: {
              mimeType,
              data: base64Data,
            },
          },
          { text: prompt },
        ],
      },
    ],
    config: {
      responseMimeType: 'application/json',
      responseSchema: COURSE_RESPONSE_SCHEMA,
    },
  });

  if (!text) {
    throw new Error('Gemini không trả về dữ liệu từ tệp tài liệu. Vui lòng thử lại.');
  }

  return normalizeCourseData(JSON.parse(text) as CourseData);
}

/**
 * Chuyển đổi nội dung đề cương thô sang cấu trúc `CourseData` chuẩn bằng Gemini Structured JSON qua server proxy `/api/gemini`.
 */
export async function parseSyllabusToCourse(rawText: string): Promise<CourseData> {
  const trimmed = rawText.trim();
  if (!trimmed) {
    throw new Error('Vui lòng nhập nội dung đề cương môn học trước khi phân tích.');
  }

  const prompt = `Bạn là trợ lý học thuật cho sinh viên đại học.
Hãy phân tích đề cương môn học dưới đây thành một khóa ôn thi có cấu trúc JSON chuẩn bằng tiếng Việt.
Yêu cầu BẮT BUỘC:
- Chia thành các chương/phần (chapters) bám sát đúng nội dung đề cương, mỗi chương có 2 đến 4 mục kiến thức cụ thể (lessons).
- TUYỆT ĐỐI KHÔNG lặp tiền tố "Bài 1:" ở các mục, và KHÔNG bịa tên chung chung kiểu "Khái niệm cơ bản" hay "Chiến lược đạt điểm cao".
- Mỗi mục học có baseMinutes (25–50 phút), 3 gạch đầu dòng lý thuyết cốt lõi (keyPoints, công thức toán bọc trong $...$), và 1–2 câu hỏi trắc nghiệm (quizzes).

Nội dung đề cương:
"""
${trimmed}
"""`;

  const text = await callGeminiProxy({
    tier: 'lite',
    contents: prompt,
    config: {
      responseMimeType: 'application/json',
      responseSchema: COURSE_RESPONSE_SCHEMA,
    },
  });

  if (!text) {
    throw new Error('Gemini không trả về dữ liệu. Vui lòng thử lại.');
  }

  return normalizeCourseData(JSON.parse(text) as CourseData);
}
