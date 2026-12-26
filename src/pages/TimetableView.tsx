import type { DayPlan } from '../types/study';

interface TimetableViewProps {
  days: DayPlan[];
}

export function TimetableView({ days }: TimetableViewProps) {
  if (days.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
        Chưa có lịch ôn thi. Hãy tạo lộ trình ở tab Thiết lập.
      </div>
    );
  }

  return (
    <section className="mx-auto max-w-4xl space-y-5">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Lịch ôn thi tổng quan</h2>
        <p className="mt-1 text-sm text-slate-600">
          Theo dõi tải học tập từng ngày và các bài được tự động bù sang ngày ít tải nhất.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {days.map((day) => (
          <div
            key={day.dayIndex}
            className={`rounded-xl border p-4 ${
              day.isReviewDay
                ? 'border-indigo-200 bg-indigo-50/50'
                : 'border-slate-200 bg-white'
            }`}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">
                {day.dateLabel}
                {day.isReviewDay && (
                  <span className="ml-2 rounded-full bg-indigo-100 px-2 py-0.5 text-[11px] font-semibold text-indigo-700">
                    Ngày tổng ôn
                  </span>
                )}
              </h3>
              <span className="text-xs font-semibold text-slate-500">
                {day.totalMinutes} phút
              </span>
            </div>

            <ul className="mt-3 space-y-2">
              {day.tasks.length === 0 ? (
                <li className="text-xs text-slate-400">Không có bài học nào.</li>
              ) : (
                day.tasks.map((task) => (
                  <li
                    key={task.id}
                    className="flex items-center justify-between gap-2 rounded-lg bg-slate-50 px-3 py-2 text-xs"
                  >
                    <span className={task.completed ? 'text-slate-400 line-through' : 'text-slate-800'}>
                      {task.title}
                    </span>
                    <div className="flex shrink-0 items-center gap-1.5">
                      {task.isMakeup && (
                        <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800">
                          Bù bài
                        </span>
                      )}
                      <span className="text-slate-500">{task.estimatedMinutes}p</span>
                    </div>
                  </li>
                ))
              )}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
