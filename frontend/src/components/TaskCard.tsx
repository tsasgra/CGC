import { AlertTriangle, CheckCircle2, Clock, RefreshCw } from 'lucide-react';
import type { ScheduledTask } from '../types/study';

interface TaskCardProps {
  task: ScheduledTask;
  onStartQuiz?: (task: ScheduledTask) => void;
  onMarkMissed?: (taskId: string) => void;
  onToggleComplete?: (taskId: string) => void;
}

export function TaskCard({
  task,
  onStartQuiz,
  onMarkMissed,
  onToggleComplete,
}: TaskCardProps) {
  return (
    <div
      className={`rounded-xl border p-4 transition-colors ${
        task.completed
          ? 'border-emerald-200 bg-emerald-50/40'
          : 'border-slate-200 bg-white shadow-xs'
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="text-xs font-medium text-slate-500">{task.chapterTitle}</p>
          <h3 className="mt-0.5 text-base font-semibold text-slate-900">{task.title}</h3>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {task.isMakeup && (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
              <RefreshCw className="h-3 w-3" />
              Bù bài
            </span>
          )}
          {task.needsReview && (
            <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-semibold text-rose-700">
              <AlertTriangle className="h-3 w-3" />
              Cần ôn lại
            </span>
          )}
          <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
            <Clock className="h-3 w-3" />
            {task.estimatedMinutes} phút
          </span>
        </div>
      </div>

      {task.keyPoints.length > 0 && (
        <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-slate-600">
          {task.keyPoints.map((point, idx) => (
            <li key={idx}>{point}</li>
          ))}
        </ul>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-2">
        {onToggleComplete && (
          <button
            type="button"
            onClick={() => onToggleComplete(task.id)}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
              task.completed
                ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            {task.completed ? 'Đã hoàn thành' : 'Đánh dấu xong'}
          </button>
        )}

        {onStartQuiz && task.quizzes.length > 0 && (
          <button
            type="button"
            onClick={() => onStartQuiz(task)}
            className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-indigo-700"
          >
            Làm Quiz ({task.quizzes.length} câu)
          </button>
        )}

        {onMarkMissed && !task.completed && !task.isReviewDayTask && (
          <button
            type="button"
            onClick={() => onMarkMissed(task.id)}
            className="ml-auto rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800 transition-colors hover:bg-amber-100"
          >
            Bỏ lỡ / Bù bài
          </button>
        )}
      </div>
    </div>
  );
}
