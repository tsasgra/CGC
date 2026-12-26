import type { StudyPlanRecord } from '../../types/study';
import type {
  CourseComputedMetrics,
  DashboardCourse,
  DashboardCoursePlan,
  DashboardState,
} from './types';

export const WEEKDAYS = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'] as const;

const DASHBOARD_STORAGE_KEY = 'miulearn.dashboard.v1';

const pad2 = (n: number): string => String(n).padStart(2, '0');

export function dateKey(d: Date = new Date()): string {
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

export function addDays(isoDate: string, days: number): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const next = new Date(y, m - 1, d + days, 12, 0, 0);
  return dateKey(next);
}

export function distanceDays(fromIso: string, toIso: string): number {
  const [fy, fm, fd] = fromIso.split('-').map(Number);
  const [ty, tm, td] = toIso.split('-').map(Number);
  const fromUtc = Date.UTC(fy, fm - 1, fd);
  const toUtc = Date.UTC(ty, tm - 1, td);
  return Math.round((toUtc - fromUtc) / 86_400_000);
}

export function formatDay(isoDate: string, includeYear = false): string {
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  const [year, month, day] = parts;
  return includeYear ? `${day}/${month}/${year}` : `${day}/${month}`;
}

export function weekOf(isoDate: string): string[] {
  const [y, m, d] = isoDate.split('-').map(Number);
  const jsDay = new Date(y, m - 1, d, 12, 0, 0).getDay(); // 0 = Sun
  const mondayOffset = (jsDay + 6) % 7;
  const monday = addDays(isoDate, -mondayOffset);
  return WEEKDAYS.map((_, i) => addDays(monday, i));
}

export function countdownLabel(days: number): string {
  if (days < 0) return 'Đã qua';
  if (days === 0) return 'Hôm nay';
  return `Còn ${days} ngày`;
}

export function calcStreak(activityDates: Set<string>, today: string): number {
  let cursor = activityDates.has(today) ? today : addDays(today, -1);
  let count = 0;
  while (activityDates.has(cursor)) {
    count += 1;
    cursor = addDays(cursor, -1);
  }
  return count;
}

export function computeCourseMetrics(
  course: DashboardCourse,
  plan: DashboardCoursePlan,
  today: string,
): CourseComputedMetrics {
  const safeTotal = Math.max(1, course.totalTopics);
  const percent = Math.min(100, Math.round((100 * course.completedCount) / safeTotal));
  const remainingTopics = Math.max(
    0,
    course.totalTopics - course.completedCount - course.skippedCount,
  );
  const examDays = distanceDays(today, plan.examDate);
  const availableMinutes = Math.max(0, examDays) * Math.max(15, plan.dailyMinutes);
  const late =
    remainingTopics > 0 &&
    (examDays <= 0 || course.remainingMinutes > availableMinutes);

  return {
    percent,
    remainingTopics,
    examDays,
    late,
    overdueCount: course.overdueCount,
  };
}

export function createDemoDashboardState(today: string = dateKey()): DashboardState {
  const pastFiveDays = [5, 4, 3, 2, 1].map((offset) => addDays(today, -offset));

  const courses: DashboardCourse[] = [
    {
      id: 'gt1',
      name: 'Giải tích 1',
      totalTopics: 12,
      completedCount: 5,
      reviewCount: 0,
      skippedCount: 0,
      nextTopicTitle: 'Các quy tắc tính đạo hàm',
      nextTopicMinutes: 45,
      overdueCount: 0,
      remainingMinutes: 275,
      source: 'demo',
    },
    {
      id: 'ds',
      name: 'Đại số tuyến tính',
      totalTopics: 6,
      completedCount: 0,
      reviewCount: 0,
      skippedCount: 0,
      nextTopicTitle: 'Ma trận và phép cộng',
      nextTopicMinutes: 30,
      overdueCount: 0,
      remainingMinutes: 230,
      source: 'demo',
    },
    {
      id: 'gt2',
      name: 'Giải tích 2',
      totalTopics: 6,
      completedCount: 0,
      reviewCount: 0,
      skippedCount: 0,
      nextTopicTitle: 'Tích phân kép trên hình chữ nhật',
      nextTopicMinutes: 35,
      overdueCount: 0,
      remainingMinutes: 230,
      source: 'demo',
    },
  ];

  const plans: Record<string, DashboardCoursePlan> = {
    gt1: {
      examDate: addDays(today, 14),
      goalScore: 8.0,
      dailyMinutes: 45,
    },
    ds: {
      examDate: addDays(today, 18),
      goalScore: 8.0,
      dailyMinutes: 45,
    },
    gt2: {
      examDate: addDays(today, 23),
      goalScore: 8.0,
      dailyMinutes: 45,
    },
  };

  return {
    studentName: 'Minh Anh',
    selectedCourseId: 'gt1',
    courses,
    plans,
    activityDates: pastFiveDays,
  };
}

function isValidIsoDate(value: unknown): value is string {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value);
}

export function loadDashboardState(today: string = dateKey()): DashboardState {
  try {
    const raw = localStorage.getItem(DASHBOARD_STORAGE_KEY);
    if (!raw) return createDemoDashboardState(today);
    const parsed = JSON.parse(raw) as Partial<DashboardState> | null;
    if (
      !parsed ||
      typeof parsed.studentName !== 'string' ||
      !Array.isArray(parsed.courses) ||
      !parsed.plans ||
      typeof parsed.plans !== 'object'
    ) {
      return createDemoDashboardState(today);
    }

    const validCourses = parsed.courses.filter(
      (c): c is DashboardCourse =>
        Boolean(c) &&
        typeof c.id === 'string' &&
        typeof c.name === 'string' &&
        typeof c.totalTopics === 'number',
    );

    const safePlans: Record<string, DashboardCoursePlan> = {};
    for (const c of validCourses) {
      const p = parsed.plans[c.id];
      safePlans[c.id] = {
        examDate: isValidIsoDate(p?.examDate) ? p.examDate : addDays(today, 14),
        goalScore:
          typeof p?.goalScore === 'number' && p.goalScore >= 0.5 && p.goalScore <= 10
            ? Math.round(p.goalScore * 2) / 2
            : 8.0,
        dailyMinutes:
          typeof p?.dailyMinutes === 'number' && p.dailyMinutes >= 15 && p.dailyMinutes <= 600
            ? Math.round(p.dailyMinutes)
            : 45,
      };
    }

    const selectedCourseId =
      typeof parsed.selectedCourseId === 'string' &&
      validCourses.some((c) => c.id === parsed.selectedCourseId)
        ? parsed.selectedCourseId
        : (validCourses[0]?.id ?? '');

    const activityDates = Array.isArray(parsed.activityDates)
      ? parsed.activityDates.filter(isValidIsoDate)
      : [];

    return {
      studentName: parsed.studentName.trim() || 'Minh Anh',
      selectedCourseId,
      courses: validCourses,
      plans: safePlans,
      activityDates,
    };
  } catch {
    return createDemoDashboardState(today);
  }
}

export function saveDashboardState(state: DashboardState): boolean {
  try {
    localStorage.setItem(DASHBOARD_STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

/**
 * Nối dữ liệu StudyPlanRecord thật từ `loadLatestStudyPlan()` (nếu có) vào trạng thái Dashboard,
 * giữ nguyên điểm mục tiêu / ngày thi người dùng đã chỉnh trên Dashboard.
 */
export function mergeSyncedStudyPlan(
  current: DashboardState,
  record: StudyPlanRecord,
  today: string,
): DashboardState {
  const allTasks = record.schedule_days.flatMap((d) =>
    d.tasks.filter((t) => !t.isReviewDayTask),
  );
  const totalLessonsFromCourse = record.course_data.chapters.reduce(
    (sum, ch) => sum + ch.lessons.length,
    0,
  );
  const totalTopics = Math.max(allTasks.length, totalLessonsFromCourse, 1);
  const completedCount = allTasks.filter((t) => t.completed).length;
  const reviewCount = allTasks.filter((t) => !t.completed && t.needsReview).length;
  const overdueCount = allTasks.filter((t) => !t.completed && t.isMakeup).length;
  const remainingMinutes = allTasks
    .filter((t) => !t.completed)
    .reduce((sum, t) => sum + t.estimatedMinutes, 0);
  const nextTask = allTasks.find((t) => !t.completed);

  const courseId = record.course_data.id || 'synced-course';
  const courseName = record.course_title || record.course_data.title || 'Môn học của bạn';

  const syncedCourse: DashboardCourse = {
    id: courseId,
    name: courseName,
    totalTopics,
    completedCount,
    reviewCount,
    skippedCount: 0,
    nextTopicTitle: nextTask?.title,
    nextTopicMinutes: nextTask?.estimatedMinutes,
    overdueCount,
    remainingMinutes,
    source: 'synced',
  };

  const baseDate = record.updated_at ? record.updated_at.slice(0, 10) : today;
  const derivedExamDate = addDays(
    isValidIsoDate(baseDate) ? baseDate : today,
    Math.max(1, Math.round(record.total_days || 7)),
  );
  const avgDaily = record.schedule_days.length
    ? Math.max(
        30,
        Math.round(
          record.schedule_days.reduce((sum, d) => sum + d.totalMinutes, 0) /
            record.schedule_days.length,
        ),
      )
    : 45;

  const existingPlan = current.plans[courseId];
  const nextPlan: DashboardCoursePlan = existingPlan ?? {
    examDate: derivedExamDate,
    goalScore: 8.0,
    dailyMinutes: avgDaily,
  };

  const withoutExisting = current.courses.filter((c) => c.id !== courseId);
  const nextCourses = [syncedCourse, ...withoutExisting];

  const nextActivity = new Set(current.activityDates);
  if (completedCount > 0) {
    nextActivity.add(today);
  }

  return {
    ...current,
    selectedCourseId: current.selectedCourseId || courseId,
    courses: nextCourses,
    plans: {
      ...current.plans,
      [courseId]: nextPlan,
    },
    activityDates: [...nextActivity],
  };
}
