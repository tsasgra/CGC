import { useEffect, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Calendar,
  CalendarClock,
  FastForward,
  Loader2,
  RotateCcw,
  SkipForward,
  X,
} from 'lucide-react';
import { ApiError, overdueApi, type RoadmapTopicDTO } from '../../../services/api';

interface MakeupModalProps {
  courseId: string;
  isOpen: boolean;
  initialTopic: RoadmapTopicDTO | null;
  topics: RoadmapTopicDTO[];
  onClose: () => void;
  onSuccess: (message: string) => void;
}

function getTomorrowIso(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function MakeupModal({
  courseId,
  isOpen,
  initialTopic,
  topics,
  onClose,
  onSuccess,
}: MakeupModalProps) {
  const eligibleTopics = topics.filter(
    (t) => t.status !== 'completed' && t.status !== 'skipped',
  );

  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [action, setAction] = useState<'tomorrow' | 'date' | 'skip'>('tomorrow');
  const [targetDate, setTargetDate] = useState<string>(getTomorrowIso);
  const [dayMode, setDayMode] = useState<'merge' | 'cascade'>('cascade');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmWarning, setConfirmWarning] = useState<{
    type: 'overload' | 'prereq';
    message: string;
  } | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setError(null);
    setConfirmWarning(null);
    setAction('tomorrow');
    setTargetDate(getTomorrowIso());
    if (initialTopic) {
      setSelectedIds([initialTopic.id]);
    } else {
      const overdue = eligibleTopics.filter((t) => t.overdue);
      if (overdue.length > 0) {
        setSelectedIds(overdue.map((t) => t.id));
      } else if (eligibleTopics.length > 0) {
        setSelectedIds([eligibleTopics[0].id]);
      } else {
        setSelectedIds([]);
      }
    }
  }, [isOpen, initialTopic?.id]);

  if (!isOpen) return null;

  const toggleTopic = (id: string) => {
    setConfirmWarning(null);
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const executeAction = async (forceConfirm = false) => {
    if (selectedIds.length === 0) return;
    setSubmitting(true);
    setError(null);
    try {
      if (action === 'tomorrow') {
        const res = await overdueApi.rescheduleDay(courseId, {
          topicIds: selectedIds,
          quickAction: 'shift_tomorrow',
          mode: 'cascade',
          forceOverload: forceConfirm,
        });
        const movedTotal = res.updatedTopics?.length || selectedIds.length;
        onSuccess(`Đã đẩy sang ngày mai và tự động điều chỉnh lại ${movedTotal} chủ đề còn lại!`);
        onClose();
      } else if (action === 'date') {
        const res = await overdueApi.rescheduleDay(courseId, {
          topicIds: selectedIds,
          targetDate,
          mode: dayMode,
          forceOverload: forceConfirm,
        });
        const movedTotal = res.updatedTopics?.length || selectedIds.length;
        onSuccess(
          dayMode === 'cascade'
            ? `Đã chuyển sang ${targetDate} và tự động điều chỉnh lịch cho ${movedTotal} chủ đề còn lại!`
            : `Đã gộp ${selectedIds.length} chủ đề vào ngày ${targetDate}.`,
        );
        onClose();
      } else {
        await overdueApi.skip(courseId, {
          topicIds: selectedIds,
          confirmPrerequisiteRisk: forceConfirm,
        });
        onSuccess(`Đã bỏ qua ${selectedIds.length} chủ đề (bạn vẫn có thể khôi phục bất kỳ lúc nào).`);
        onClose();
      }
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) {
        if (err.data?.requiresOverloadConfirm) {
          setConfirmWarning({ type: 'overload', message: err.message });
          return;
        }
        if (err.data?.requiresPrerequisiteConfirm) {
          setConfirmWarning({ type: 'prereq', message: err.message });
          return;
        }
      }
      setError(err instanceof Error ? err.message : 'Không thể cập nhật lịch học.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      onClick={() => !submitting && onClose()}
    >
      <div
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-white/10 bg-[#1B202C] p-6 shadow-2xl"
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
                Xử lý trễ hạn / Điều chỉnh lịch
              </h2>
              <p className="text-xs text-[#94A3B8]">
                Chọn 1 hoặc nhiều bài để dời sang ngày khác hoặc bỏ qua tạm thời
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={submitting}
            onClick={onClose}
            className="rounded-xl p-1.5 text-[#94A3B8] hover:bg-white/5 hover:text-white"
            aria-label="Đóng"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {error && (
          <div className="mt-4 flex items-start gap-2 rounded-xl border border-[#F45D32]/40 bg-[#F45D32]/10 p-3 text-xs font-medium text-[#FFD1B8]">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#F45D32]" />
            <span>{error}</span>
          </div>
        )}

        {confirmWarning && (
          <div className="mt-4 space-y-2 rounded-2xl border border-[#FCD34D]/40 bg-[#FCD34D]/10 p-3.5 text-xs text-[#FDE68A]">
            <p className="font-bold">Cảnh báo từ hệ thống xếp lịch:</p>
            <p>{confirmWarning.message}</p>
            <button
              type="button"
              disabled={submitting}
              onClick={() => void executeAction(true)}
              className="rounded-xl bg-[#FCD34D] px-3.5 py-1.5 text-xs font-extrabold text-[#111827] hover:bg-[#FBBF24]"
            >
              Vẫn tiếp tục xác nhận
            </button>
          </div>
        )}

        {eligibleTopics.length === 0 ? (
          <div className="mt-5 rounded-2xl border border-[#2EC492]/30 bg-[#2EC492]/10 p-4 text-center text-sm font-semibold text-[#2EC492]">
            Bạn đã hoàn thành toàn bộ bài học, không có bài nào bị trễ hạn!
          </div>
        ) : (
          <div className="mt-5 space-y-4">
            {/* Topic Multi-Select */}
            <div>
              <p className="mb-2 text-xs font-bold text-[#94A3B8]">
                Chủ đề cần xử lý ({selectedIds.length} đã chọn):
              </p>
              <div className="max-h-44 space-y-1.5 overflow-y-auto pr-1">
                {eligibleTopics.map((topic) => {
                  const isSelected = selectedIds.includes(topic.id);
                  return (
                    <button
                      key={topic.id}
                      type="button"
                      onClick={() => toggleTopic(topic.id)}
                      className={`flex w-full items-center justify-between gap-3 rounded-2xl border px-3.5 py-2.5 text-left transition-colors ${
                        isSelected
                          ? 'border-[#F45D32] bg-[#F45D32]/10'
                          : 'border-white/10 bg-[#0E1117] hover:border-white/20'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="truncate text-xs font-bold text-white sm:text-sm">
                          {topic.code ? `${topic.code}. ` : ''}
                          {topic.title}
                        </p>
                        <p className="mt-0.5 text-[11px] text-[#94A3B8]">
                          {topic.scheduledDate || 'Chưa xếp'} · {topic.estimatedMinutes} phút
                        </p>
                      </div>
                      {topic.overdue && (
                        <span className="shrink-0 rounded-full bg-[#F45D32]/20 px-2 py-0.5 text-[10px] font-bold text-[#F45D32]">
                          Quá hạn
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Action Strategy */}
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => {
                  setAction('tomorrow');
                  setConfirmWarning(null);
                }}
                className={`flex flex-col items-center gap-1 rounded-2xl border p-3 text-center text-xs font-bold ${
                  action === 'tomorrow'
                    ? 'border-[#3B82F6] bg-[#3B82F6]/15 text-white'
                    : 'border-white/10 bg-[#0E1117] text-[#94A3B8]'
                }`}
              >
                <FastForward className="h-4 w-4 text-[#60A5FA]" />
                <span>Sang ngày mai</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setAction('date');
                  setConfirmWarning(null);
                }}
                className={`flex flex-col items-center gap-1 rounded-2xl border p-3 text-center text-xs font-bold ${
                  action === 'date'
                    ? 'border-[#3B82F6] bg-[#3B82F6]/15 text-white'
                    : 'border-white/10 bg-[#0E1117] text-[#94A3B8]'
                }`}
              >
                <Calendar className="h-4 w-4 text-[#FCD34D]" />
                <span>Chọn ngày</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setAction('skip');
                  setConfirmWarning(null);
                }}
                className={`flex flex-col items-center gap-1 rounded-2xl border p-3 text-center text-xs font-bold ${
                  action === 'skip'
                    ? 'border-[#F45D32] bg-[#F45D32]/15 text-white'
                    : 'border-white/10 bg-[#0E1117] text-[#94A3B8]'
                }`}
              >
                <SkipForward className="h-4 w-4 text-[#F45D32]" />
                <span>Bỏ qua bài</span>
              </button>
            </div>

            {action === 'date' && (
              <div className="space-y-2.5 rounded-2xl border border-white/10 bg-[#0E1117] p-3.5">
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#CBD5E1]">
                    Ngày mục tiêu (trước ngày thi)
                  </label>
                  <input
                    type="date"
                    value={targetDate}
                    onChange={(e) => setTargetDate(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-[#1B202C] px-3 py-2 text-sm text-white color-scheme-dark focus:border-[#3B82F6] focus:outline-none"
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setDayMode('cascade')}
                    className={`flex-1 rounded-xl border py-2 text-xs font-bold ${
                      dayMode === 'cascade'
                        ? 'border-[#3B82F6] bg-[#3B82F6]/15 text-white'
                        : 'border-white/10 text-[#94A3B8]'
                    }`}
                  >
                    Tự động đẩy các bài sau (Khuyên dùng)
                  </button>
                  <button
                    type="button"
                    onClick={() => setDayMode('merge')}
                    className={`flex-1 rounded-xl border py-2 text-xs font-bold ${
                      dayMode === 'merge'
                        ? 'border-[#3B82F6] bg-[#3B82F6]/15 text-white'
                        : 'border-white/10 text-[#94A3B8]'
                    }`}
                  >
                    Chỉ gộp vào ngày đó
                  </button>
                </div>
              </div>
            )}

            <div className="flex items-start gap-2 rounded-2xl border border-white/5 bg-[#0E1117] p-3 text-xs text-[#CBD5E1]">
              <CalendarClock className="mt-0.5 h-4 w-4 shrink-0 text-[#3B82F6]" />
              <p>
                Khi bạn đổi ngày, hệ thống sẽ tự động sắp xếp lại ngày học cho toàn bộ các chủ đề phía sau theo đúng thứ tự tiên quyết và quỹ giờ rảnh trước ngày thi.
              </p>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="mt-6 flex items-center justify-end gap-2.5">
          <button
            type="button"
            disabled={submitting}
            onClick={onClose}
            className="rounded-xl border border-white/10 bg-[#0E1117] px-4 py-2.5 text-sm font-semibold text-[#94A3B8] hover:text-white"
          >
            Hủy
          </button>
          {eligibleTopics.length > 0 && (
            <button
              type="button"
              disabled={submitting || selectedIds.length === 0}
              onClick={() => void executeAction(false)}
              className="inline-flex items-center gap-2 rounded-xl bg-[#F45D32] px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#E04D24] disabled:opacity-50"
            >
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <RotateCcw className="h-4 w-4" />
              )}
              <span>Xác nhận cập nhật</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
