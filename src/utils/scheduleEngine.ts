import type {
  CourseData,
  DayPlan,
  MasteryLevel,
  ScheduledTask,
} from '../types/study';

export const MASTERY_MULTIPLIERS: Record<MasteryLevel, number> = {
  unknown: 1.4,
  forgot: 1.15,
  vague: 0.9,
  solid: 0.4,
};

function sumMinutes(tasks: ScheduledTask[]): number {
  return tasks.reduce((acc, task) => acc + task.estimatedMinutes, 0);
}

function buildDateLabel(dayIndex: number): string {
  const date = new Date();
  date.setDate(date.getDate() + dayIndex);
  const dd = String(date.getDate()).padStart(2, '0');
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  return `Ngày ${dayIndex + 1} (${dd}/${mm})`;
}

/**
 * Tạo lịch ôn thi động từ dữ liệu môn học, mức độ hiểu từng chương và số ngày ôn.
 * - Nhân hệ số thời lượng theo mastery: unknown (1.4), forgot (1.15), vague (0.9), solid (0.4).
 * - Chia đều bài vào các ngày học và chừa ngày cuối làm ngày tổng ôn (nếu totalDays >= 2).
 */
export function generateSchedule(
  course: CourseData,
  chapterMastery: Record<string, MasteryLevel>,
  totalDays: number
): DayPlan[] {
  const safeDays = Math.max(1, Math.floor(totalDays));
  const hasReviewDay = safeDays >= 2;
  const studyDayCount = hasReviewDay ? safeDays - 1 : safeDays;

  const allTasks: ScheduledTask[] = course.chapters.flatMap((chapter) => {
    const mastery: MasteryLevel = chapterMastery[chapter.id] ?? 'vague';
    const multiplier = MASTERY_MULTIPLIERS[mastery];

    return chapter.lessons.map((lesson) => ({
      id: `task-${lesson.id}`,
      lessonId: lesson.id,
      chapterId: chapter.id,
      chapterTitle: chapter.title,
      title: lesson.title,
      estimatedMinutes: Math.max(10, Math.round(lesson.baseMinutes * multiplier)),
      mastery,
      keyPoints: lesson.keyPoints,
      quizzes: lesson.quizzes,
      completed: false,
      isMakeup: false,
      needsReview: false,
    }));
  });

  const days: DayPlan[] = Array.from({ length: safeDays }, (_, index) => ({
    dayIndex: index,
    dateLabel: buildDateLabel(index),
    isReviewDay: hasReviewDay && index === safeDays - 1,
    totalMinutes: 0,
    tasks: [],
  }));

  // Phân bổ tuần tự theo chương sao cho tổng thời gian mỗi ngày cân bằng nhất
  const totalStudyMinutes = sumMinutes(allTasks);
  const targetPerDay = studyDayCount > 0 ? totalStudyMinutes / studyDayCount : totalStudyMinutes;

  let currentDay = 0;
  for (let i = 0; i < allTasks.length; i++) {
    const task = allTasks[i];
    const remainingTasks = allTasks.length - i;
    const remainingDays = studyDayCount - currentDay;

    // Nếu đã vượt mục tiêu ngày hiện tại và vẫn còn ngày trống phía sau, chuyển sang ngày tiếp theo
    if (
      currentDay < studyDayCount - 1 &&
      days[currentDay].tasks.length > 0 &&
      days[currentDay].totalMinutes + task.estimatedMinutes * 0.5 > targetPerDay &&
      remainingTasks >= remainingDays
    ) {
      currentDay += 1;
    }

    days[currentDay].tasks.push(task);
    days[currentDay].totalMinutes = sumMinutes(days[currentDay].tasks);
  }

  // Nếu có ngày học nào bị trống trong khi ngày trước có >1 bài, cân bằng nhẹ lại
  for (let d = 0; d < studyDayCount; d++) {
    if (days[d].tasks.length === 0) {
      const donor = days
        .slice(0, studyDayCount)
        .filter((day) => day.tasks.length > 1)
        .sort((a, b) => b.totalMinutes - a.totalMinutes)[0];

      if (donor) {
        const moved = donor.tasks.pop();
        if (moved) {
          days[d].tasks.push(moved);
          donor.totalMinutes = sumMinutes(donor.tasks);
          days[d].totalMinutes = sumMinutes(days[d].tasks);
        }
      }
    }
  }

  // Ngày cuối cùng làm ngày Tổng ôn
  if (hasReviewDay) {
    const reviewDay = days[safeDays - 1];
    reviewDay.tasks.push({
      id: `task-final-review-${course.id}`,
      lessonId: 'final-review',
      chapterId: 'review',
      chapterTitle: 'Tổng ôn trước kỳ thi',
      title: `Tổng ôn toàn bộ môn ${course.title} & Làm đề thử`,
      estimatedMinutes: 60,
      mastery: 'vague',
      keyPoints: [
        'Xem lại toàn bộ các bài được gắn cờ "Cần ôn lại" sau khi làm quiz.',
        'Ôn nhanh các công thức cốt lõi ở những chương từng đánh giá Chưa biết / Đã quên.',
        'Tự bấm giờ làm 1 đề thi thử hoàn chỉnh để làm quen áp lực thời gian.',
      ],
      quizzes: [],
      completed: false,
      isMakeup: false,
      needsReview: false,
      isReviewDayTask: true,
    });
    reviewDay.totalMinutes = sumMinutes(reviewDay.tasks);
  }

  return days;
}

/**
 * Dời 1 bài bị bỏ lỡ từ `fromDayIndex` sang ngày tương lai ít tải nhất và bật cờ `isMakeup: true`.
 * Hàm thuần (không mutate mảng đầu vào).
 */
export function rescheduleMissedTask(
  days: DayPlan[],
  fromDayIndex: number,
  taskId: string
): DayPlan[] {
  const sourceDay = days.find((d) => d.dayIndex === fromDayIndex);
  if (!sourceDay) return days;

  const taskToMove = sourceDay.tasks.find((t) => t.id === taskId);
  if (!taskToMove) return days;

  const futureDays = days.filter((d) => d.dayIndex > fromDayIndex);
  if (futureDays.length === 0) return days;

  // Ưu tiên ngày học thường ít tải nhất; nếu chỉ còn ngày tổng ôn thì dời vào ngày tổng ôn
  const futureStudyDays = futureDays.filter((d) => !d.isReviewDay);
  const candidates = futureStudyDays.length > 0 ? futureStudyDays : futureDays;

  const targetDay = candidates.reduce((lightest, current) =>
    current.totalMinutes < lightest.totalMinutes ? current : lightest
  );

  const updatedTask: ScheduledTask = {
    ...taskToMove,
    isMakeup: true,
    completed: false,
  };

  return days.map((day) => {
    if (day.dayIndex === fromDayIndex) {
      const nextTasks = day.tasks.filter((t) => t.id !== taskId);
      return {
        ...day,
        tasks: nextTasks,
        totalMinutes: sumMinutes(nextTasks),
      };
    }

    if (day.dayIndex === targetDay.dayIndex) {
      const nextTasks = [updatedTask, ...day.tasks];
      return {
        ...day,
        tasks: nextTasks,
        totalMinutes: sumMinutes(nextTasks),
      };
    }

    return day;
  });
}
