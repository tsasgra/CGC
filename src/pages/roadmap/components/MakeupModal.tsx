import { useEffect, useState } from 'react';
import { AlertTriangle, CalendarClock, RotateCcw, X } from 'lucide-react';
import type { DayPlan, ScheduledTask } from '../../../types/study';

interface MakeupModalProps {
  isOpen: boolean;
  initialTask: ScheduledTask | null;
  days: DayPlan[];
  onClose: () => void;
  onConfirmReschedule: (dayIndex: number, taskId: string) => void;
}

export function MakeupModal({
  isOpen,
  initialTask,
  days,
  onClose,
  onConfirmReschedule,
}: MakeupModalProps) {
  const incompleteEntries = days.flatMap((day) =>
    day.tasks
      .filter((t) => !t.completed && !t.isReviewDayTask)
      .map((task) => ({ day, task }))
  );

  const [selectedTaskId, setSelectedTaskId] = useState<string>('');

  useEffect(() => {
    if (!isOpen) return;
    if (initialTask) {
      setSelectedTaskId(initialTask.id);
    } else if (incompleteEntries.length > 0) {
      setSelectedTaskId(incompleteEntries[0].task.id);
    }
  }, [isOpen, initialTask]);

  if (!isOpen) return null;

  const selectedEntry =
    incompleteEntries.find((e) => e.task.id === selectedTaskId) ??
    incompleteEntries[0];

  const handleConfirm = () => {
    if (!selectedEntry) return;
    onConfirmReschedule(selectedEntry.day.dayIndex, selectedEntry.task.id);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-3xl border border-white/10 bg-[#1B202C] p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#F45D32]/15 text-[#F45D32]">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-white">
                Xử lý trễ hạn / Bù bài
              </h2>
              <p className="text-xs text-[#94A3B8]">
                Tự động đẩy bài sang ngày tương lai ít tải nhất và gắn nhãn Bù
                bài
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-1.5 text-[#94A3B8] hover:bg-white/5 hover:text-white"
            aria-label="Đóng"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Task Selector */}
        {incompleteEntries.length === 0 ? (
          <div className="mt-5 rounded-2xl border border-[#2EC492]/30 bg-[#2EC492]/10 p-4 text-center text-sm font-semibold text-[#2EC492]">
            Bạn đã hoàn thành toàn bộ bài học, không có bài nào bị trễ hạn!
          </div>
        ) : (
          <div className="mt-5 space-y-3">
            <p className="text-xs font-bold text-[#94A3B8]">
              Chọn bài học cần dời lịch bù:
            </p>
            <div className="max-h-56 space-y-2 overflow-y-auto pr-1">
              {incompleteEntries.map(({ day, task }) => {
                const isSelected = selectedEntry?.task.id === task.id;
                return (
                  <button
                    key={task.id}
                    type="button"
                    onClick={() => setSelectedTaskId(task.id)}
                    className={`flex w-full items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-left transition-colors ${
                      isSelected
                        ? 'border-[#F45D32] bg-[#F45D32]/10'
                        : 'border-white/10 bg-[#0E1117] hover:border-white/20'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-white">
                        {task.title}
                      </p>
                      <p className="mt-0.5 text-xs text-[#94A3B8]">
                        {day.dateLabel} · {task.estimatedMinutes} phút
                      </p>
                    </div>
                    {task.isMakeup && (
                      <span className="shrink-0 rounded-full bg-[#F45D32]/20 px-2 py-0.5 text-[11px] font-bold text-[#F45D32]">
                        Bù bài
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="flex items-start gap-2.5 rounded-2xl border border-white/5 bg-[#0E1117] p-3.5 text-xs text-[#CBD5E1]">
              <CalendarClock className="mt-0.5 h-4 w-4 shrink-0 text-[#3B82F6]" />
              <p>
                Hệ thống sẽ dùng thuật toán cân bằng tải{' '}
                <code className="text-[#60A5FA]">rescheduleMissedTask</code> để
                dời bài sang ngày tương lai trống nhất mà không làm vỡ lịch tổng
                ôn.
              </p>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="mt-6 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-white/10 bg-[#0E1117] px-4 py-2.5 text-sm font-semibold text-[#94A3B8] hover:text-white"
          >
            Hủy
          </button>
          {incompleteEntries.length > 0 && (
            <button
              type="button"
              onClick={handleConfirm}
              className="inline-flex items-center gap-2 rounded-xl bg-[#F45D32] px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#E04D24]"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Xác nhận dời sang Bù bài</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
