export type MasteryLevel = 'unknown' | 'forgot' | 'vague' | 'solid';

export interface QuizItem {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface Lesson {
  id: string;
  chapterId: string;
  chapterTitle: string;
  title: string;
  baseMinutes: number;
  keyPoints: string[];
  quizzes: QuizItem[];
}

export interface Chapter {
  id: string;
  title: string;
  lessons: Lesson[];
}

export interface CourseData {
  id: string;
  title: string;
  description?: string;
  aiGenerated?: boolean;
  chapters: Chapter[];
}

export interface ScheduledTask {
  id: string;
  lessonId: string;
  chapterId: string;
  chapterTitle: string;
  title: string;
  estimatedMinutes: number;
  mastery: MasteryLevel;
  keyPoints: string[];
  quizzes: QuizItem[];
  completed: boolean;
  isMakeup: boolean;
  needsReview: boolean;
  isReviewDayTask?: boolean;
}

export interface DayPlan {
  dayIndex: number;
  dateLabel: string;
  isReviewDay: boolean;
  totalMinutes: number;
  tasks: ScheduledTask[];
}

export interface StudyPlanRecord {
  id?: string;
  course_title: string;
  total_days: number;
  chapter_mastery: Record<string, MasteryLevel>;
  course_data: CourseData;
  schedule_days: DayPlan[];
  created_at?: string;
  updated_at?: string;
}
