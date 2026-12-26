export interface DashboardCourse {
  id: string;
  name: string;
  totalTopics: number;
  completedCount: number;
  reviewCount: number;
  skippedCount: number;
  nextTopicTitle?: string;
  nextTopicMinutes?: number;
  overdueCount: number;
  remainingMinutes: number;
  source: 'demo' | 'synced';
}

export interface DashboardCoursePlan {
  examDate: string; // YYYY-MM-DD (ngày thi, không có giờ thi)
  goalScore: number; // 0.5 .. 10.0, step 0.5
  dailyMinutes: number;
}

export interface DashboardState {
  studentName: string;
  selectedCourseId: string;
  courses: DashboardCourse[];
  plans: Record<string, DashboardCoursePlan>;
  activityDates: string[]; // YYYY-MM-DD
}

export interface CourseComputedMetrics {
  percent: number;
  remainingTopics: number;
  examDays: number;
  late: boolean;
  overdueCount: number;
}

export type DashboardModalState =
  | { type: 'streak' }
  | { type: 'edit-exam'; courseId: string }
  | null;
