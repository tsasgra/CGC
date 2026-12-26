import { GoogleGenAI, Type } from '@google/genai';
import type { CourseData } from '../types/study';

const GEMINI_MODEL = 'gemini-2.5-flash';

function getGeminiClient(): GoogleGenAI {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY as string | undefined;
  if (!apiKey) {
    throw new Error(
      'Chưa cấu hình VITE_GEMINI_API_KEY trong file .env. Vui lòng thêm API key hoặc dùng môn học mẫu có sẵn.'
    );
  }
  return new GoogleGenAI({ apiKey });
}

/**
 * Chuyển đổi nội dung đề cương thô sang cấu trúc `CourseData` chuẩn bằng Gemini 2.5 Flash Structured JSON.
 * Kết quả luôn gắn cờ `aiGenerated: true` để hiển thị nhãn minh bạch và cho phép người dùng duyệt/sửa trước khi tạo lịch.
 */
export async function parseSyllabusToCourse(rawText: string): Promise<CourseData> {
  const trimmed = rawText.trim();
  if (!trimmed) {
    throw new Error('Vui lòng nhập nội dung đề cương môn học trước khi phân tích.');
  }

  const ai = getGeminiClient();

  const prompt = `Bạn là trợ lý học thuật cho sinh viên đại học.
Hãy phân tích đề cương môn học dưới đây thành một khóa ôn thi có cấu trúc JSON chuẩn bằng tiếng Việt.
Yêu cầu:
- Chia thành các chương (chapters), mỗi chương có 1 đến 2 bài học (lessons).
- Mỗi bài học có baseMinutes (từ 25 đến 60 phút), đúng 3 gạch đầu dòng lý thuyết cốt lõi (keyPoints), và 1 đến 2 câu hỏi trắc nghiệm (quizzes) gồm 4 đáp án (options), correctIndex (0..3) và giải thích ngắn (explanation).

Nội dung đề cương:
"""
${trimmed}
"""`;

  const response = await ai.models.generateContent({
    model: GEMINI_MODEL,
    contents: prompt,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          title: { type: Type.STRING },
          description: { type: Type.STRING },
          chapters: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                title: { type: Type.STRING },
                lessons: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      id: { type: Type.STRING },
                      chapterId: { type: Type.STRING },
                      chapterTitle: { type: Type.STRING },
                      title: { type: Type.STRING },
                      baseMinutes: { type: Type.NUMBER },
                      keyPoints: {
                        type: Type.ARRAY,
                        items: { type: Type.STRING },
                      },
                      quizzes: {
                        type: Type.ARRAY,
                        items: {
                          type: Type.OBJECT,
                          properties: {
                            id: { type: Type.STRING },
                            question: { type: Type.STRING },
                            options: {
                              type: Type.ARRAY,
                              items: { type: Type.STRING },
                            },
                            correctIndex: { type: Type.NUMBER },
                            explanation: { type: Type.STRING },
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
      },
    },
  });

  const text = response.text;
  if (!text) {
    throw new Error('Gemini không trả về dữ liệu. Vui lòng thử lại.');
  }

  const parsed = JSON.parse(text) as CourseData;

  return {
    ...parsed,
    id: parsed.id || `ai-course-${Date.now()}`,
    aiGenerated: true,
    chapters: (parsed.chapters ?? []).map((chapter, cIdx) => {
      const chapterId = chapter.id || `ai-ch-${cIdx + 1}`;
      return {
        ...chapter,
        id: chapterId,
        lessons: (chapter.lessons ?? []).map((lesson, lIdx) => ({
          ...lesson,
          id: lesson.id || `${chapterId}-l${lIdx + 1}`,
          chapterId,
          chapterTitle: lesson.chapterTitle || chapter.title,
          baseMinutes: Number(lesson.baseMinutes) || 35,
          keyPoints: lesson.keyPoints ?? [],
          quizzes: lesson.quizzes ?? [],
        })),
      };
    }),
  };
}
