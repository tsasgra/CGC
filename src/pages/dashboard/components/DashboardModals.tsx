import { useEffect, useState } from 'react';
import { CalendarDays, Check, Clock3, Flame, X } from 'lucide-react';
import { countdownLabel, distanceDays, formatDay } from '../dashboardData';
import type { DashboardCourse, DashboardCoursePlan, DashboardModalState } from '../types';

const DAILY_PRESETS = [30, 45, 60, 90] as const;

interface DashboardModalsProps {
  modal: DashboardModalState;
  today: string;
  streakCount: number;
  studiedToday: boolean;
  courses: DashboardCourse[];
  plans: Record<string, DashboardCoursePlan>;
  onClose: () => void;
  onSaveExamPlan: (courseId: string, examDate: string, dailyMinutes: number) => void;
  onToggleStudiedToday: () => void;
}

function EditExamForm({
  course,
  plan,
  today,
  onClose,
  onSave,
}: {
  course: DashboardCourse;
  plan: DashboardCoursePlan;
  today: string;
  onClose: () => void;
  onSave: (examDate: string, dailyMinutes: number) => void;
}) {
  const [examDate, setExamDate] = useState(plan.examDate);
  const [dailyMinutes, setDailyMinutes] = useState(plan.dailyMinutes);

  const previewDays = examDate ? distanceDays(today, examDate) : null;

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!examDate) return;
        const clampedMinutes = Math.min(360, Math.max(15, Math.round(dailyMinutes || 45)));
        onSave(examDate, clampedMinutes);
      }}
      className="space-y-5"
    >
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-[#3B82F6]">
          Lịch ôn thi
        </p>
        <h3 className="mt-1 text-xl font-bold text-white">{course.name}</h3>
        <p className="mt-1 text-sm text-[#94A3B8]">
          Chỉ cần nhập ngày thi và số phút học mỗi ngày. Không cần nhập giờ thi.
        </p>
      </div>

      <div>
        <label
          htmlFor="miu-exam-date-input"
          className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-[#F8FAFC]"
        >
          <CalendarDays size={15} className="text-[#FCD34D]" />
          Ngày thi
        </label>
        <input
          id="miu-exam-date-input"
          type="date"
          required
          value={examDate}
          onChange={(e) => setExamDate(e.target.value)}
          className="w-full rounded-xl border border-white/10 bg-[#0E1117] px-3.5 py-2.5 text-sm font-medium text-white focus:border-[#3B82F6] focus:outline-none"
        />
        {previewDays !== null && (
          <p className="mt-1.5 text-xs font-medium text-[#94A3B8]">
            Ngày {formatDay(examDate, true)} ·{' '}
            <span className={previewDays < 0 ? 'text-[#FF8C70]' : 'text-[#2EC492]'}>
              {countdownLabel(previewDays)}
            </span>
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor="miu-daily-minutes-input"
          className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-[#F8FAFC]"
        >
          <Clock3 size={15} className="text-[#4A78FF]" />
          Số phút học mỗi ngày
        </label>

        <div className="mb-2.5 grid grid-cols-4 gap-2">
          {DAILY_PRESETS.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => setDailyMinutes(preset)}
              className={`rounded-xl border px-2 py-2 text-xs font-semibold transition-colors ${
                dailyMinutes === preset
                  ? 'border-[#3B82F6] bg-[#3B82F6]/20 text-white'
                  : 'border-white/10 bg-[#0E1117] text-[#94A3B8] hover:border-white/25 hover:text-white'
              }`}
            >
              {preset} phút
            </button>
          ))}
        </div>

        <input
          id="miu-daily-minutes-input"
          type="number"
          min={15}
          max={360}
          step={5}
          value={dailyMinutes}
          onChange={(e) => setDailyMinutes(Number(e.target.value))}
          className="w-full rounded-xl border border-white/10 bg-[#0E1117] px-3.5 py-2.5 text-sm font-medium text-white focus:border-[#3B82F6] focus:outline-none"
        />
      </div>

      <div className="flex items-center justify-end gap-2.5 pt-2">
        <button
          type="button"
          onClick={onClose}
          className="rounded-xl border border-white/10 bg-[#0E1117] px-4 py-2.5 text-sm font-semibold text-[#94A3B8] hover:bg-white/5 hover:text-white"
        >
          Hủy
        </button>
        <button
          type="submit"
          className="rounded-xl bg-[#3B82F6] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#2563EB]"
        >
          Lưu lịch thi
        </button>
      </div>
    </form>
  );
}

export function DashboardModals({
  modal,
  today,
  streakCount,
  studiedToday,
  courses,
  plans,
  onClose,
  onSaveExamPlan,
  onToggleStudiedToday,
}: DashboardModalsProps) {
  useEffect(() => {
    if (!modal) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [modal, onClose]);

  if (!modal) return null;

  const targetCourse =
    modal.type === 'edit-exam'
      ? courses.find((c) => c.id === modal.courseId) ?? null
      : null;
  const targetPlan = targetCourse ? plans[targetCourse.id] : null;

  return (
    <div
      className="miu-dash-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={modal.type === 'streak' ? 'Chuỗi ngày học' : 'Chỉnh ngày thi'}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="miu-dash-modal relative">
        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng"
          className="absolute top-4 right-4 flex h-9 w-9 items-center justify-center rounded-full bg-white/5 text-[#94A3B8] hover:bg-white/10 hover:text-white"
        >
          <X size={18} />
        </button>

        {modal.type === 'streak' && (
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#4A78FF]/20 text-[#FF822D]">
                <Flame size={26} fill="#ff822d" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">Chuỗi ngày học</h3>
                <p className="text-sm text-[#94A3B8]">
                  Hiện tại: <strong className="text-white">{streakCount} ngày liên tiếp</strong>
                </p>
              </div>
            </div>

            <p className="rounded-2xl border border-white/5 bg-[#0E1117] p-4 text-sm leading-relaxed text-[#CBD5E1]">
              {studiedToday
                ? 'Tuyệt vời! Bạn đã hoàn thành mục tiêu học hôm nay và giữ vững chuỗi.'
                : 'Hoàn thành ít nhất một chủ đề hoặc bài kiểm tra hôm nay để duy trì chuỗi học của bạn nhé!'}
            </p>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <button
                type="button"
                onClick={onToggleStudiedToday}
                className="inline-flex items-center gap-2 rounded-xl bg-[#2EC492] px-4 py-2.5 text-sm font-semibold text-[#111827] hover:bg-[#26b082]"
              >
                <Check size={16} strokeWidth={3} />
                {studiedToday ? 'Bỏ đánh dấu hôm nay' : 'Đánh dấu đã học hôm nay'}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl bg-white/10 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/15"
              >
                Đóng
              </button>
            </div>
          </div>
        )}

        {modal.type === 'edit-exam' && targetCourse && targetPlan && (
          <EditExamForm
            course={targetCourse}
            plan={targetPlan}
            today={today}
            onClose={onClose}
            onSave={(nextDate, nextDaily) => {
              onSaveExamPlan(targetCourse.id, nextDate, nextDaily);
              onClose();
            }}
          />
        )}
      </div>
    </div>
  );
}
