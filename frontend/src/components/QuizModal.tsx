import { X } from 'lucide-react';
import type { ScheduledTask } from '../types/study';

interface QuizModalProps {
  task: ScheduledTask | null;
  onClose: () => void;
  onFinishQuiz?: (taskId: string, passed: boolean) => void;
}

export function QuizModal({ task, onClose, onFinishQuiz }: QuizModalProps) {
  if (!task) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
      <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-indigo-600">{task.chapterTitle}</p>
            <h2 className="mt-0.5 text-lg font-bold text-slate-900">
              Quiz: {task.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            aria-label="Đóng"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 space-y-3 text-sm text-slate-600">
          <p>
            Placeholder QuizModal — bài này có <strong>{task.quizzes.length}</strong> câu hỏi trắc
            nghiệm. Frontend Dev sẽ triển khai luồng chọn đáp án & chấm điểm tại đây.
          </p>
        </div>

        <div className="mt-6 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Đóng
          </button>
          {onFinishQuiz && (
            <button
              type="button"
              onClick={() => {
                onFinishQuiz(task.id, true);
                onClose();
              }}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              Hoàn thành Quiz
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
