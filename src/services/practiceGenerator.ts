import type { QuizItem } from '../types/study';
import {
  getAllTopicsOfCourse,
  MIU_COURSES,
  type EssayQuestion,
} from '../data/miuCourses';
import {
  generateLivePracticeEssays,
  generateLivePracticeMcq,
} from './aiBridge';

export type PracticeDifficulty = 'basic' | 'medium' | 'hard';

export interface PracticeCourseOption {
  id: string;
  title: string;
  symbol: string;
  chapters: Array<{ id: string; title: string; topicCount: number }>;
}

export interface PracticeExam {
  id: string;
  title: string;
  subtitle: string;
  durationMinutes: number;
  tag: 'Giữa kỳ' | 'Cuối kỳ';
  chapterTitles: string[];
  questionCount: number;
}

export interface GeneratedMcqResult {
  title: string;
  difficulty: PracticeDifficulty;
  aiGenerated: boolean;
  questions: QuizItem[];
}

export interface GeneratedEssayResult {
  title: string;
  aiGenerated: boolean;
  essays: EssayQuestion[];
}

function findFallbackCurriculumCourse(courseTitle: string) {
  const lower = courseTitle.toLowerCase();
  if (lower.includes('đại số')) {
    return MIU_COURSES.find((c) => c.id === 'linear-algebra') ?? null;
  }
  if (lower.includes('giải tích')) {
    return MIU_COURSES.find((c) => c.id === 'calculus-1') ?? null;
  }
  return null;
}

function cycleAndSlice<T>(items: T[], count: number): T[] {
  if (items.length === 0) return [];
  const result: T[] = [];
  for (let i = 0; i < count; i++) {
    result.push(items[i % items.length]);
  }
  return result;
}

/**
 * Xây dựng danh sách đề thi Giữa kỳ / Cuối kỳ bám sát đúng các chương thật của môn học trên Supabase.
 */
export function buildExamsForCourse(course: PracticeCourseOption): PracticeExam[] {
  const half = Math.max(1, Math.ceil(course.chapters.length / 2));
  const midtermChapters = course.chapters.slice(0, half).map((c) => c.title);
  const allChapters = course.chapters.map((c) => c.title);

  return [
    {
      id: `midterm-${course.id}`,
      title: `Đề thi Giữa kỳ ${course.title} — Chuẩn HUST`,
      subtitle:
        midtermChapters.length > 0
          ? `Trọng tâm: ${midtermChapters.join(' · ')}`
          : `Nửa đầu chương trình môn ${course.title}`,
      durationMinutes: 20,
      tag: 'Giữa kỳ',
      chapterTitles: midtermChapters,
      questionCount: 6,
    },
    {
      id: `final-${course.id}`,
      title: `Đề thi Cuối kỳ ${course.title} — Tổng hợp`,
      subtitle: `Bao phủ toàn bộ ${course.chapters.length} chương môn ${course.title}`,
      durationMinutes: 30,
      tag: 'Cuối kỳ',
      chapterTitles: allChapters,
      questionCount: 10,
    },
  ];
}

/**
 * Sinh đề trắc nghiệm sống bằng Gemini 3.5 Flash Lite theo đúng môn & chương thật từ Supabase.
 */
export async function generateAiMcqExam(params: {
  courseTitle: string;
  chapterTitles: string[];
  difficulty: PracticeDifficulty;
  count?: number;
  labelPrefix?: string;
}): Promise<GeneratedMcqResult> {
  const targetCount = params.count ?? 6;
  const difficultyLabel =
    params.difficulty === 'basic'
      ? 'Cơ bản'
      : params.difficulty === 'hard'
        ? 'Nâng cao'
        : 'Trung bình';

  const liveQuestions = await generateLivePracticeMcq({
    courseTitle: params.courseTitle,
    chapterTitles: params.chapterTitles,
    difficulty: params.difficulty,
    count: targetCount,
  });

  if (liveQuestions && liveQuestions.length > 0) {
    return {
      title: params.labelPrefix
        ? `${params.labelPrefix} · ${params.courseTitle}`
        : `Đề Trắc nghiệm AI · ${params.courseTitle} (${difficultyLabel})`,
      difficulty: params.difficulty,
      aiGenerated: true,
      questions: liveQuestions,
    };
  }

  // Emergency fallback only if Gemini API fails/quota exceeded
  const fallbackCourse = findFallbackCurriculumCourse(params.courseTitle);
  const fallbackPool = fallbackCourse
    ? getAllTopicsOfCourse(fallbackCourse).flatMap((t) => [
        ...t.quickChecks,
        ...t.quizzes,
      ])
    : [];

  return {
    title: params.labelPrefix
      ? `${params.labelPrefix} · ${params.courseTitle}`
      : `Đề Trắc nghiệm · ${params.courseTitle} (${difficultyLabel})`,
    difficulty: params.difficulty,
    aiGenerated: false,
    questions: cycleAndSlice(fallbackPool, targetCount).map((q, idx) => ({
      ...q,
      id: `${q.id}-fb-${idx}`,
    })),
  };
}

/**
 * Sinh đề tự luận sống bằng Gemini theo đúng môn & chương thật từ Supabase.
 */
export async function generateAiEssayExam(params: {
  courseTitle: string;
  chapterTitles: string[];
}): Promise<GeneratedEssayResult> {
  const liveEssays = await generateLivePracticeEssays({
    courseTitle: params.courseTitle,
    chapterTitles: params.chapterTitles,
  });

  if (liveEssays && liveEssays.length > 0) {
    return {
      title: `Đề Tự luận AI · ${params.courseTitle}`,
      aiGenerated: true,
      essays: liveEssays,
    };
  }

  const fallbackCourse = findFallbackCurriculumCourse(params.courseTitle);
  return {
    title: `Đề Tự luận · ${params.courseTitle}`,
    aiGenerated: false,
    essays: fallbackCourse?.essays ?? [],
  };
}
