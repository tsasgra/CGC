import type {
  CourseData,
  DayPlan,
  MasteryLevel,
  ScheduledTask,
} from '../../../types/study';
import { LINEAR_ALGEBRA_COURSE } from '../../../data/linearAlgebra';
import { generateSchedule } from '../../../utils/scheduleEngine';
import { loadLatestStudyPlan } from '../../../services/supabase';

export interface ActiveRoadmapCourse {
  course: CourseData;
  symbol: string;
  symbolBg: string;
  symbolColor: string;
  examDateLabel: string;
  daysLeft: number;
  days: DayPlan[];
}

const CALCULUS_1_DEFAULT: CourseData = {
  id: 'calculus-1-hust',
  title: 'Giải tích 1',
  description:
    'Đề cương ôn thi Giải tích 1 HUST gồm các chương trọng tâm: Giới hạn, Đạo hàm, Tích phân.',
  aiGenerated: false,
  chapters: [
    {
      id: 'gt1-ch1',
      title: 'Chương 1. Hàm số và giới hạn',
      lessons: [
        {
          id: 'gt1-ch1-l1',
          chapterId: 'gt1-ch1',
          chapterTitle: 'Chương 1. Hàm số và giới hạn',
          title: 'Hàm số sơ cấp & Hàm ngược',
          baseMinutes: 30,
          keyPoints: [
            'Xác định miền xác định, miền giá trị và tính đơn điệu của hàm số.',
            'Hàm ngược tồn tại khi và chỉ khi hàm số là song ánh trên miền xét.',
          ],
          quizzes: [
            {
              id: 'q-gt1-1',
              question: 'Điều kiện để hàm số f: X → Y có hàm ngược là gì?',
              options: ['Đơn ánh', 'Toàn ánh', 'Song ánh', 'Liên tục'],
              correctIndex: 2,
              explanation: 'Hàm số có hàm ngược khi và chỉ khi nó là song ánh.',
            },
          ],
        },
        {
          id: 'gt1-ch1-l2',
          chapterId: 'gt1-ch1',
          chapterTitle: 'Chương 1. Hàm số và giới hạn',
          title: 'Giới hạn dãy số & Giới hạn hàm số',
          baseMinutes: 35,
          keyPoints: [
            'Áp dụng nguyên lý kẹp và các giới hạn cơ bản sin(x)/x → 1 khi x → 0.',
          ],
          quizzes: [
            {
              id: 'q-gt1-2',
              question: 'Giới hạn lim (x → 0) của sin(3x) / x bằng bao nhiêu?',
              options: ['0', '1', '3', '1/3'],
              correctIndex: 2,
              explanation: 'Khi x → 0, sin(3x) ~ 3x nên sin(3x)/x → 3.',
            },
          ],
        },
        {
          id: 'gt1-ch1-l3',
          chapterId: 'gt1-ch1',
          chapterTitle: 'Chương 1. Hàm số và giới hạn',
          title: 'Vô cùng bé & Vô cùng lớn tương đương',
          baseMinutes: 35,
          keyPoints: [
            'Chỉ thay thế vô cùng bé tương đương trong tích/thương, cẩn trọng trong tổng/hiệu.',
          ],
          quizzes: [],
        },
        {
          id: 'gt1-ch1-l4',
          chapterId: 'gt1-ch1',
          chapterTitle: 'Chương 1. Hàm số và giới hạn',
          title: 'Hàm số liên tục & Phân loại điểm gián đoạn',
          baseMinutes: 35,
          keyPoints: [
            'Phân biệt điểm gián đoạn khử được, điểm gián đoạn bước nhảy và loại 2.',
          ],
          quizzes: [],
        },
      ],
    },
    {
      id: 'gt1-ch2',
      title: 'Chương 2. Đạo hàm và vi phân',
      lessons: [
        {
          id: 'gt1-ch2-l1',
          chapterId: 'gt1-ch2',
          chapterTitle: 'Chương 2. Đạo hàm và vi phân',
          title: 'Định nghĩa và ý nghĩa đạo hàm',
          baseMinutes: 30,
          keyPoints: [
            'Đạo hàm tại x₀ là hệ số góc tiếp tuyến của đồ thị hàm số tại điểm đó.',
            'Hàm khả vi tại x₀ thì liên tục tại x₀, nhưng chiều ngược lại không đúng.',
          ],
          quizzes: [
            {
              id: 'q-gt1-3',
              question: 'Nếu hàm số f(x) có đạo hàm tại x₀ thì khẳng định nào luôn đúng?',
              options: [
                'f(x) liên tục tại x₀',
                'f(x) có cực trị tại x₀',
                'f\'(x₀) = 0',
                'f(x) đồng biến quanh x₀',
              ],
              correctIndex: 0,
              explanation: 'Tính khả vi tại một điểm luôn kéo theo tính liên tục tại điểm đó.',
            },
          ],
        },
        {
          id: 'gt1-ch2-l2',
          chapterId: 'gt1-ch2',
          chapterTitle: 'Chương 2. Đạo hàm và vi phân',
          title: 'Các quy tắc tính đạo hàm',
          baseMinutes: 45,
          keyPoints: [
            'Nắm chắc quy tắc đạo hàm tổng, tích, thương: (uv)\' = u\'v + uv\'.',
            'Áp dụng công thức Leibniz cho đạo hàm cấp cao của tích hai hàm số.',
            'Biến đổi logarit hóa giúp tính đạo hàm hàm lũy thừa mũ u(x)^v(x) nhanh chóng.',
          ],
          quizzes: [
            {
              id: 'q-gt1-4',
              question: 'Đạo hàm của hàm số y = x · eˣ là gì?',
              options: ['eˣ', '(x + 1)eˣ', 'x · eˣ', '(x - 1)eˣ'],
              correctIndex: 1,
              explanation: 'Theo quy tắc tích: y\' = 1·eˣ + x·eˣ = (x + 1)eˣ.',
            },
          ],
        },
        {
          id: 'gt1-ch2-l3',
          chapterId: 'gt1-ch2',
          chapterTitle: 'Chương 2. Đạo hàm và vi phân',
          title: 'Đạo hàm của hàm hợp',
          baseMinutes: 35,
          keyPoints: [
            'Quy tắc dây chuyền (Chain Rule): (f(g(x)))\' = f\'(g(x)) · g\'(x).',
          ],
          quizzes: [],
        },
        {
          id: 'gt1-ch2-l4',
          chapterId: 'gt1-ch2',
          chapterTitle: 'Chương 2. Đạo hàm và vi phân',
          title: 'Vi phân và tính gần đúng',
          baseMinutes: 40,
          keyPoints: [
            'Vi phân cấp 1: df(x) = f\'(x)dx; dùng f(x₀ + Δx) ≈ f(x₀) + f\'(x₀)Δx để tính gần đúng.',
          ],
          quizzes: [],
        },
      ],
    },
    {
      id: 'gt1-ch3',
      title: 'Chương 3. Nguyên hàm và tích phân',
      lessons: [
        {
          id: 'gt1-ch3-l1',
          chapterId: 'gt1-ch3',
          chapterTitle: 'Chương 3. Nguyên hàm và tích phân',
          title: 'Nguyên hàm & Đổi biến số',
          baseMinutes: 40,
          keyPoints: [
            'Nhận diện vi phân u\'(x)dx để đặt ẩn phụ t = u(x).',
          ],
          quizzes: [],
        },
        {
          id: 'gt1-ch3-l2',
          chapterId: 'gt1-ch3',
          chapterTitle: 'Chương 3. Nguyên hàm và tích phân',
          title: 'Tích phân từng phần',
          baseMinutes: 40,
          keyPoints: [
            'Thứ tự ưu tiên đặt u: Logarit → Đa thức → Lượng giác → Mũ.',
          ],
          quizzes: [],
        },
        {
          id: 'gt1-ch3-l3',
          chapterId: 'gt1-ch3',
          chapterTitle: 'Chương 3. Nguyên hàm và tích phân',
          title: 'Tích phân xác định & Ứng dụng',
          baseMinutes: 35,
          keyPoints: [
            'Áp dụng công thức Newton-Leibniz và tính diện tích hình phẳng.',
          ],
          quizzes: [],
        },
        {
          id: 'gt1-ch3-l4',
          chapterId: 'gt1-ch3',
          chapterTitle: 'Chương 3. Nguyên hàm và tích phân',
          title: 'Tích phân suy rộng',
          baseMinutes: 40,
          keyPoints: [
            'Xét hội tụ bằng định nghĩa và tiêu chuẩn so sánh.',
          ],
          quizzes: [],
        },
      ],
    },
  ],
};

function formatFutureDate(daysFromNow: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysFromNow);
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

function buildDefaultMastery(course: CourseData): Record<string, MasteryLevel> {
  return Object.fromEntries(
    course.chapters.map((ch) => [ch.id, 'vague' as MasteryLevel])
  );
}

function markCompletedLessons(
  days: DayPlan[],
  completedLessonIds: Set<string>
): DayPlan[] {
  return days.map((day) => ({
    ...day,
    tasks: day.tasks.map((task) =>
      completedLessonIds.has(task.lessonId)
        ? { ...task, completed: true }
        : task
    ),
  }));
}

function inferSymbol(course: CourseData): {
  symbol: string;
  symbolBg: string;
  symbolColor: string;
} {
  const lower = course.title.toLowerCase();
  if (lower.includes('đại số')) {
    return {
      symbol: 'Σ',
      symbolBg: 'bg-white',
      symbolColor: 'text-[#7C3AED]',
    };
  }
  if (lower.includes('giải tích 2')) {
    return {
      symbol: '∂',
      symbolBg: 'bg-white',
      symbolColor: 'text-[#059669]',
    };
  }
  if (lower.includes('giải tích')) {
    return {
      symbol: '∫',
      symbolBg: 'bg-white',
      symbolColor: 'text-[#2563EB]',
    };
  }
  return {
    symbol: '✦',
    symbolBg: 'bg-white',
    symbolColor: 'text-[#7C3AED]',
  };
}

export async function loadActiveRoadmapCourses(): Promise<ActiveRoadmapCourse[]> {
  const calcDaysRaw = generateSchedule(
    CALCULUS_1_DEFAULT,
    buildDefaultMastery(CALCULUS_1_DEFAULT),
    14
  );
  // Pre-complete 5/12 topics (Chapter 1 + first lesson of Chapter 2) matching 42% progress
  const calcDays = markCompletedLessons(
    calcDaysRaw,
    new Set([
      'gt1-ch1-l1',
      'gt1-ch1-l2',
      'gt1-ch1-l3',
      'gt1-ch1-l4',
      'gt1-ch2-l1',
    ])
  );

  const linAlgDays = generateSchedule(
    LINEAR_ALGEBRA_COURSE,
    buildDefaultMastery(LINEAR_ALGEBRA_COURSE),
    18
  );

  const list: ActiveRoadmapCourse[] = [
    {
      course: CALCULUS_1_DEFAULT,
      ...inferSymbol(CALCULUS_1_DEFAULT),
      examDateLabel: formatFutureDate(14),
      daysLeft: 14,
      days: calcDays,
    },
    {
      course: LINEAR_ALGEBRA_COURSE,
      ...inferSymbol(LINEAR_ALGEBRA_COURSE),
      examDateLabel: formatFutureDate(18),
      daysLeft: 18,
      days: linAlgDays,
    },
  ];

  // Merge latest saved plan from Supabase / localStorage if present
  try {
    const { data } = await loadLatestStudyPlan();
    if (data && data.course_data && data.schedule_days?.length > 0) {
      const existingIdx = list.findIndex(
        (item) => item.course.id === data.course_data.id
      );
      const savedEntry: ActiveRoadmapCourse = {
        course: data.course_data,
        ...inferSymbol(data.course_data),
        examDateLabel: formatFutureDate(data.total_days || 10),
        daysLeft: data.total_days || 10,
        days: data.schedule_days,
      };
      if (existingIdx >= 0) {
        list[existingIdx] = savedEntry;
      } else {
        list.unshift(savedEntry);
      }
    }
  } catch {
    // Ignore storage/network errors and keep pre-activated courses
  }

  return list;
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
