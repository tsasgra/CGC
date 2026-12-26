import type {
  CourseData,
  DayPlan,
  ScheduledTask,
} from '../../../types/study';
import { fetchLiveUserBundle } from '../../../services/supabaseData';

export interface ActiveRoadmapCourse {
  course: CourseData;
  symbol: string;
  symbolBg: string;
  symbolColor: string;
  examDateLabel: string;
  daysLeft: number;
  days: DayPlan[];
  learnCourseKey: 'calculus-1' | 'linear-algebra';
}

export interface LiveRoadmapPayload {
  courses: ActiveRoadmapCourse[];
  activityDates: Set<string>;
  streakCount: number;
}

const VIETNAMESE_WEEKDAYS = [
  'Chủ nhật',
  'Thứ 2',
  'Thứ 3',
  'Thứ 4',
  'Thứ 5',
  'Thứ 6',
  'Thứ 7',
];

function formatIsoToWeekdayLabel(isoDate: string): string {
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3) return isoDate;
  const d = new Date(parts[0], parts[1] - 1, parts[2], 12, 0, 0);
  const weekday = VIETNAMESE_WEEKDAYS[d.getDay()];
  const dd = String(parts[2]).padStart(2, '0');
  const mm = String(parts[1]).padStart(2, '0');
  return `${weekday}, ${dd}/${mm}`;
}

function formatIsoToFullDate(isoDate: string): string {
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

function calcDaysUntilIso(isoDate: string): number {
  const now = new Date();
  const todayUtc = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  const [y, m, d] = isoDate.split('-').map(Number);
  const targetUtc = Date.UTC(y, m - 1, d);
  return Math.max(0, Math.round((targetUtc - todayUtc) / 86_400_000));
}

export async function loadActiveRoadmapPayload(): Promise<LiveRoadmapPayload> {
  const bundle = await fetchLiveUserBundle();
  if (!bundle) {
    return {
      courses: [],
      activityDates: new Set<string>(),
      streakCount: 0,
    };
  }

  const activityDates = new Set(bundle.activityLogs.map((l) => l.study_date));

  const courses: ActiveRoadmapCourse[] = bundle.courses.map((dbCourse) => {
    const dbTopics = bundle.topics.filter((t) => t.course_id === dbCourse.id);

    // Group chapters
    const chapterMap = new Map<
      string,
      { id: string; title: string; order: number; lessons: CourseData['chapters'][number]['lessons'] }
    >();

    // Group tasks by scheduled_date
    const dayMap = new Map<string, ScheduledTask[]>();

    for (const t of dbTopics) {
      const ch = chapterMap.get(t.chapter_id) ?? {
        id: t.chapter_id,
        title: t.chapter_title,
        order: t.chapter_order,
        lessons: [],
      };
      const lessonKey = t.syllabus_topic_key || t.id;
      ch.lessons.push({
        id: lessonKey,
        chapterId: t.chapter_id,
        chapterTitle: t.chapter_title,
        title: t.title,
        baseMinutes: t.estimated_minutes,
        keyPoints: [],
        quizzes: [],
      });
      chapterMap.set(t.chapter_id, ch);

      const dateKey =
        t.scheduled_date || new Date().toISOString().split('T')[0];
      const list = dayMap.get(dateKey) ?? [];
      list.push({
        id: t.id,
        lessonId: lessonKey,
        chapterId: t.chapter_id,
        chapterTitle: t.chapter_title,
        title: t.title,
        estimatedMinutes: t.estimated_minutes,
        mastery: t.status === 'completed' ? 'solid' : 'vague',
        keyPoints: [],
        quizzes: [],
        completed: t.status === 'completed',
        isMakeup: t.reschedule_count > 0 || t.overdue,
        needsReview: t.status === 'needs_review',
      });
      dayMap.set(dateKey, list);
    }

    const sortedDates = Array.from(dayMap.keys()).sort();
    const days: DayPlan[] = sortedDates.map((iso, idx) => {
      const tasks = dayMap.get(iso) ?? [];
      return {
        dayIndex: idx,
        dateLabel: formatIsoToWeekdayLabel(iso),
        isReviewDay: false,
        totalMinutes: tasks.reduce((s, x) => s + x.estimatedMinutes, 0),
        tasks,
      };
    });

    const chapters = Array.from(chapterMap.values())
      .sort((a, b) => a.order - b.order)
      .map(({ id, title, lessons }) => ({ id, title, lessons }));

    const examIso = dbCourse.exam_datetime
      ? dbCourse.exam_datetime.slice(0, 10)
      : new Date(Date.now() + 14 * 86_400_000).toISOString().split('T')[0];

    const isAlgebra = dbCourse.title.toLowerCase().includes('đại số');

    return {
      course: {
        id: dbCourse.id,
        title: dbCourse.title,
        aiGenerated: false,
        chapters,
      },
      symbol: dbCourse.symbol || (isAlgebra ? 'Σ' : '∫'),
      symbolBg: 'bg-white',
      symbolColor: isAlgebra ? 'text-[#7C3AED]' : 'text-[#2563EB]',
      examDateLabel: formatIsoToFullDate(examIso),
      daysLeft: calcDaysUntilIso(examIso),
      days,
      learnCourseKey: isAlgebra ? 'linear-algebra' : 'calculus-1',
    };
  });

  return {
    courses,
    activityDates,
    streakCount: bundle.user.current_streak,
  };
}

export function getTaskCategory(task: ScheduledTask): {
  type: 'new' | 'review' | 'makeup';
  label: string;
  badgeClass: string;
  accentBorder: string;
} {
  if (task.isMakeup) {
    return {
      type: 'makeup',
      label: 'Bù bài',
      badgeClass: 'bg-[#F45D32]/15 text-[#FF8A65]',
      accentBorder: 'border-[#F45D32]/35',
    };
  }
  if (task.isReviewDayTask || task.needsReview) {
    return {
      type: 'review',
      label: 'Ôn tập',
      badgeClass: 'bg-[#9B6BFF]/15 text-[#C4B5FD]',
      accentBorder: 'border-[#9B6BFF]/35',
    };
  }
  return {
    type: 'new',
    label: 'Học mới',
    badgeClass: 'bg-[#3B82F6]/15 text-[#60A5FA]',
    accentBorder: 'border-white/10',
  };
}

export function getCourseTasks(days: DayPlan[]): ScheduledTask[] {
  return days.flatMap((d) => d.tasks.filter((t) => !t.isReviewDayTask));
}

export function formatMinutesToHours(totalMinutes: number): string {
  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  if (hours === 0) return `${mins} phút`;
  if (mins === 0) return `${hours} giờ`;
  return `${hours} giờ ${mins} phút`;
}
