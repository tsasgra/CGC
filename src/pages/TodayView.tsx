import type { DayPlan, ScheduledTask } from '../types/study';
import { TaskCard } from '../components/TaskCard';

interface TodayViewProps {
  todayPlan: DayPlan | undefined;
  onStartQuiz: (task: ScheduledTask) => void;
  onMarkMissed: (dayIndex: number, taskId: string) => void;
  onToggleComplete: (dayIndex: number, taskId: string) => void;
}

export function TodayView({
  todayPlan,
  onStartQuiz,
  onMarkMissed,
  onToggleComplete,
}: TodayViewProps) {
  if (!todayPlan) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
        Chưa có lịch ôn thi. Hãy vào mục <strong>Thiết lập lộ trình</strong> để tạo lịch.
      </div>
    );
  }

  return (
    <section className="mx-auto max-w-3xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Học hôm nay</h2>
          <p className="mt-1 text-sm text-slate-600">
            {todayPlan.dateLabel} • Tổng thời lượng dự kiến:{' '}
            <strong>{todayPlan.totalMinutes} phút</strong>
          </p>
        </div>
      </div>

      {todayPlan.tasks.length === 0 ? (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-6 text-center text-sm font-medium text-emerald-800">
          Bạn đã hoàn thành hoặc đã chuyển toàn bộ bài của hôm nay!
        </div>
      ) : (
        <div className="space-y-4">
          {todayPlan.tasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onStartQuiz={onStartQuiz}
              onMarkMissed={(taskId) => onMarkMissed(todayPlan.dayIndex, taskId)}
              onToggleComplete={(taskId) => onToggleComplete(todayPlan.dayIndex, taskId)}
            />
          ))}
        </div>
      )}
    </section>
  );
}
