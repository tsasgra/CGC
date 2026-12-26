import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock,
  GraduationCap,
  Loader2,
  Sparkles,
  Target,
} from 'lucide-react';
import {
  ApiError,
  onboardingApi,
  scheduleApi,
  type OnboardingProfile,
  type WeeklyTemplate,
} from '../../services/api';
import {
  readStoredAuthSession,
  writeStoredAuthSession,
} from '../auth/authSession';

const LEARNER_OPTIONS = [
  { value: 'Sinh viên năm 1', label: 'Sinh viên năm 1', desc: 'Đại cương: Giải tích, Đại số, Vật lý...' },
  { value: 'Sinh viên năm 2', label: 'Sinh viên năm 2', desc: 'Cơ sở ngành & Toán chuyên đề' },
  { value: 'Sinh viên năm 3-4', label: 'Sinh viên năm 3–4', desc: 'Chuyên ngành, đồ án & ôn thi cuối khóa' },
  { value: 'Học sinh THPT', label: 'Học sinh THPT', desc: 'Ôn thi đại học & đánh giá tư duy' },
] as const;

const GOAL_OPTIONS: Array<{
  value: OnboardingProfile['goalLevel'];
  label: string;
  badge: string;
  desc: string;
}> = [
  { value: 'pass', label: 'Qua môn chắc chắn', badge: '≥ 5.5', desc: 'Tập trung dạng bài nền tảng & trọng tâm đề thi' },
  { value: 'good', label: 'Đạt Khá / B+', badge: '7.0 – 8.4', desc: 'Cân bằng lý thuyết, bài tập phân dạng & kiểm tra chương' },
  { value: 'excellent', label: 'Đạt Giỏi / A+', badge: '8.5 – 10', desc: 'Micro-quiz nâng cao, kiểm chứng đầy đủ mọi chủ đề' },
];

const STYLE_OPTIONS: Array<{
  value: OnboardingProfile['studyStyle'];
  label: string;
  desc: string;
}> = [
  { value: 'daily_even', label: 'Rải đều mỗi ngày', desc: 'Mỗi ngày 45–90 phút, giữ nhịp đều đặn' },
  { value: 'weekend_heavy', label: 'Dồn cuối tuần', desc: 'Ngày thường học nhẹ, T7 & CN học chuyên sâu' },
  { value: 'short_sessions', label: 'Phiên ngắn chia nhỏ', desc: 'Các phiên 25–40 phút dễ tập trung' },
];

const TIME_SLOT_OPTIONS: Array<{
  value: OnboardingProfile['preferredTimeSlot'];
  label: string;
  range: string;
}> = [
  { value: 'morning', label: 'Buổi sáng', range: '06:00 – 11:00' },
  { value: 'afternoon', label: 'Buổi chiều', range: '13:00 – 17:30' },
  { value: 'evening', label: 'Buổi tối', range: '19:00 – 22:00' },
  { value: 'late_night', label: 'Khuya', range: '22:00 – 01:00' },
];

const DAY_KEYS: Array<{ key: keyof WeeklyTemplate; label: string }> = [
  { key: 'mon', label: 'Thứ 2' },
  { key: 'tue', label: 'Thứ 3' },
  { key: 'wed', label: 'Thứ 4' },
  { key: 'thu', label: 'Thứ 5' },
  { key: 'fri', label: 'Thứ 6' },
  { key: 'sat', label: 'Thứ 7' },
  { key: 'sun', label: 'Chủ nhật' },
];

export function OnboardingPage() {
  const navigate = useNavigate();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [loadingInitial, setLoadingInitial] = useState(true);
  const [alreadyCompleted, setAlreadyCompleted] = useState(false);

  const [learnerType, setLearnerType] = useState<string>('Sinh viên năm 1');
  const [goalLevel, setGoalLevel] = useState<OnboardingProfile['goalLevel']>('good');
  const [studyStyle, setStudyStyle] = useState<OnboardingProfile['studyStyle']>('daily_even');
  const [preferredTimeSlot, setPreferredTimeSlot] =
    useState<OnboardingProfile['preferredTimeSlot']>('evening');
  const [priorKnowledgeNote, setPriorKnowledgeNote] = useState('');
  const [weeklyTemplate, setWeeklyTemplate] = useState<WeeklyTemplate>({
    mon: 60,
    tue: 60,
    wed: 60,
    thu: 60,
    fri: 60,
    sat: 90,
    sun: 90,
  });

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void onboardingApi
      .get()
      .then((res) => {
        if (!active) return;
        setAlreadyCompleted(Boolean(res.onboardingCompleted));
        if (res.profile) {
          setLearnerType(res.profile.learnerType || 'Sinh viên năm 1');
          setGoalLevel(res.profile.goalLevel || 'good');
          setStudyStyle(res.profile.studyStyle || 'daily_even');
          setPreferredTimeSlot(res.profile.preferredTimeSlot || 'evening');
          setPriorKnowledgeNote(res.profile.priorKnowledgeNote || '');
        }
        if (res.weeklyTemplate) {
          setWeeklyTemplate(res.weeklyTemplate);
        }
      })
      .catch(() => {
        // Use defaults if first time
      })
      .finally(() => {
        if (active) setLoadingInitial(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const totalWeeklyMinutes = Object.values(weeklyTemplate).reduce((s, v) => s + v, 0);
  const activeDays = Object.values(weeklyTemplate).filter((v) => v > 0).length;
  const avgDailyMinutes = activeDays > 0 ? Math.round(totalWeeklyMinutes / activeDays) : 45;

  const handleSubmit = async () => {
    setSaving(true);
    setError(null);
    setSavedNotice(null);

    try {
      if (alreadyCompleted) {
        await onboardingApi.update({
          learnerType,
          goalLevel,
          studyStyle,
          preferredTimeSlot,
          priorKnowledgeNote: priorKnowledgeNote.trim(),
        });
        await scheduleApi.updateWeekly({
          ...weeklyTemplate,
          defaultDailyMinutes: Math.max(15, avgDailyMinutes),
        });
        setSavedNotice('Đã cập nhật khảo sát và tự động tính lại lịch học!');
      } else {
        await onboardingApi.submit({
          learnerType,
          goalLevel,
          studyStyle,
          preferredTimeSlot,
          priorKnowledgeNote: priorKnowledgeNote.trim(),
          defaultDailyMinutes: Math.max(15, avgDailyMinutes),
          weeklyTemplate,
        });
        const session = readStoredAuthSession();
        if (session) {
          writeStoredAuthSession({ ...session, onboardingCompleted: true });
        }
        setAlreadyCompleted(true);
      }

      window.setTimeout(() => {
        navigate(alreadyCompleted ? '/' : '/courses', { replace: true });
      }, 450);
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) {
        // Already completed on backend — update instead
        try {
          await onboardingApi.update({
            learnerType,
            goalLevel,
            studyStyle,
            preferredTimeSlot,
            priorKnowledgeNote: priorKnowledgeNote.trim(),
          });
          await scheduleApi.updateWeekly({
            ...weeklyTemplate,
            defaultDailyMinutes: Math.max(15, avgDailyMinutes),
          });
          navigate('/', { replace: true });
          return;
        } catch (patchErr) {
          setError(patchErr instanceof Error ? patchErr.message : 'Không thể lưu khảo sát.');
        }
      } else {
        setError(err instanceof Error ? err.message : 'Không thể lưu khảo sát cá nhân.');
      }
    } finally {
      setSaving(false);
    }
  };

  if (loadingInitial) {
    return (
      <div className="flex min-h-[65vh] flex-col items-center justify-center gap-3 text-[#94A3B8]">
        <Loader2 className="h-7 w-7 animate-spin text-[#3B82F6]" />
        <p className="text-sm font-medium">Đang tải hồ sơ khảo sát...</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {/* Header & Stepper */}
      <div className="rounded-3xl border border-white/10 bg-[#1B202C] p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[#3B82F6]/15 px-3 py-1 text-xs font-bold text-[#82ABFF]">
              <Sparkles className="h-3.5 w-3.5" />
              <span>{alreadyCompleted ? 'Chỉnh sửa khảo sát & lịch rảnh' : 'Khảo sát đầu vào'}</span>
            </div>
            <h1 className="mt-2.5 text-2xl font-extrabold text-white">
              Cá nhân hóa lộ trình ôn thi của bạn
            </h1>
            <p className="mt-1 text-sm text-[#94A3B8]">
              AI dùng thông tin này để điều chỉnh độ khó câu hỏi, phân bổ bài học và giữ đúng tiến độ trước ngày thi.
            </p>
          </div>
          {alreadyCompleted && (
            <button
              type="button"
              onClick={() => navigate('/')}
              className="rounded-xl border border-white/10 bg-[#0E1117] px-3.5 py-2 text-xs font-semibold text-[#94A3B8] hover:text-white"
            >
              Về Tổng quan
            </button>
          )}
        </div>

        {/* 3-step indicator */}
        <div className="mt-6 grid grid-cols-3 gap-2">
          {[
            { id: 1 as const, label: '1. Đối tượng & Mục tiêu', icon: GraduationCap },
            { id: 2 as const, label: '2. Nhịp học & Khung giờ', icon: Clock },
            { id: 3 as const, label: '3. Lịch rảnh T2–CN', icon: CalendarDays },
          ].map(({ id, label, icon: Icon }) => {
            const active = step === id;
            const passed = step > id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setStep(id)}
                className={`flex items-center justify-center gap-2 rounded-2xl border px-3 py-2.5 text-xs font-bold transition-all ${
                  active
                    ? 'border-[#3B82F6] bg-[#3B82F6]/20 text-white'
                    : passed
                      ? 'border-[#2EC492]/40 bg-[#2EC492]/10 text-[#2EC492]'
                      : 'border-white/10 bg-[#0E1117] text-[#94A3B8] hover:border-white/20'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="hidden sm:inline">{label}</span>
                <span className="sm:hidden">Bước {id}</span>
              </button>
            );
          })}
        </div>

        {error && (
          <div
            role="alert"
            className="mt-5 flex items-start gap-2 rounded-2xl border border-[#F45D32]/40 bg-[#F45D32]/10 px-4 py-3 text-xs font-medium text-[#FFD1B8]"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#F45D32]" />
            <span>{error}</span>
          </div>
        )}

        {savedNotice && (
          <div
            role="status"
            className="mt-5 flex items-start gap-2 rounded-2xl border border-[#2EC492]/40 bg-[#2EC492]/10 px-4 py-3 text-xs font-semibold text-[#A7F3D0]"
          >
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#2EC492]" />
            <span>{savedNotice}</span>
          </div>
        )}

        {/* Step 1 */}
        {step === 1 && (
          <div className="mt-6 space-y-6">
            <div>
              <h2 className="mb-3 flex items-center gap-2 text-sm font-bold text-white">
                <GraduationCap className="h-4 w-4 text-[#60A5FA]" />
                Bạn đang là đối tượng nào?
              </h2>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {LEARNER_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setLearnerType(opt.value)}
                    className={`rounded-2xl border p-4 text-left transition-all ${
                      learnerType === opt.value
                        ? 'border-[#3B82F6] bg-[#3B82F6]/15 ring-1 ring-[#3B82F6]'
                        : 'border-white/10 bg-[#0E1117] hover:border-white/20'
                    }`}
                  >
                    <p className="text-sm font-bold text-white">{opt.label}</p>
                    <p className="mt-1 text-xs text-[#94A3B8]">{opt.desc}</p>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <h2 className="mb-3 flex items-center gap-2 text-sm font-bold text-white">
                <Target className="h-4 w-4 text-[#FCD34D]" />
                Mục tiêu điểm số kỳ thi sắp tới
              </h2>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                {GOAL_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setGoalLevel(opt.value)}
                    className={`rounded-2xl border p-4 text-left transition-all ${
                      goalLevel === opt.value
                        ? 'border-[#FCD34D] bg-[#FCD34D]/15 ring-1 ring-[#FCD34D]'
                        : 'border-white/10 bg-[#0E1117] hover:border-white/20'
                    }`}
                  >
                    <span className="inline-block rounded-lg bg-white/10 px-2 py-0.5 text-[11px] font-bold text-[#FCD34D]">
                      {opt.badge}
                    </span>
                    <p className="mt-2 text-sm font-bold text-white">{opt.label}</p>
                    <p className="mt-1 text-xs leading-relaxed text-[#94A3B8]">{opt.desc}</p>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Step 2 */}
        {step === 2 && (
          <div className="mt-6 space-y-6">
            <div>
              <h2 className="mb-3 text-sm font-bold text-white">Phong cách học phù hợp với bạn</h2>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                {STYLE_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setStudyStyle(opt.value)}
                    className={`rounded-2xl border p-4 text-left transition-all ${
                      studyStyle === opt.value
                        ? 'border-[#3B82F6] bg-[#3B82F6]/15 ring-1 ring-[#3B82F6]'
                        : 'border-white/10 bg-[#0E1117] hover:border-white/20'
                    }`}
                  >
                    <p className="text-sm font-bold text-white">{opt.label}</p>
                    <p className="mt-1 text-xs leading-relaxed text-[#94A3B8]">{opt.desc}</p>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <h2 className="mb-3 text-sm font-bold text-white">Khung giờ tập trung học tốt nhất</h2>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {TIME_SLOT_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setPreferredTimeSlot(opt.value)}
                    className={`rounded-2xl border p-3.5 text-left transition-all ${
                      preferredTimeSlot === opt.value
                        ? 'border-[#2EC492] bg-[#2EC492]/15 ring-1 ring-[#2EC492]'
                        : 'border-white/10 bg-[#0E1117] hover:border-white/20'
                    }`}
                  >
                    <p className="text-sm font-bold text-white">{opt.label}</p>
                    <p className="mt-0.5 text-xs text-[#94A3B8]">{opt.range}</p>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label
                htmlFor="onboarding-prior-note"
                className="mb-2 block text-sm font-bold text-white"
              >
                Ghi chú kiến thức nền hiện tại (tùy chọn)
              </label>
              <textarea
                id="onboarding-prior-note"
                rows={3}
                value={priorKnowledgeNote}
                onChange={(e) => setPriorKnowledgeNote(e.target.value)}
                placeholder="Ví dụ: Đã nắm khá vững đạo hàm và giới hạn cơ bản, còn yếu tích phân suy rộng và chuỗi số..."
                className="w-full rounded-2xl border border-white/10 bg-[#0E1117] p-3.5 text-sm text-white placeholder:text-[#64748B] focus:border-[#3B82F6] focus:outline-none"
              />
            </div>
          </div>
        )}

        {/* Step 3 */}
        {step === 3 && (
          <div className="mt-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-bold text-white">
                  Lịch rảnh mặc định theo tuần (phút / ngày)
                </h2>
                <p className="mt-0.5 text-xs text-[#94A3B8]">
                  Đặt <strong>0 phút</strong> cho ngày nghỉ. Hệ thống sẽ tự phân bổ lộ trình vừa khít quỹ giờ này.
                </p>
              </div>
              <div className="rounded-xl border border-white/10 bg-[#0E1117] px-3 py-1.5 text-xs font-bold text-[#2EC492]">
                Tổng: {(totalWeeklyMinutes / 60).toFixed(1)} giờ / tuần ({activeDays} ngày học)
              </div>
            </div>

            <div className="space-y-2.5">
              {DAY_KEYS.map(({ key, label }) => {
                const mins = weeklyTemplate[key];
                return (
                  <div
                    key={key}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#0E1117] px-4 py-3"
                  >
                    <div className="w-24">
                      <p className="text-sm font-bold text-white">{label}</p>
                      <p className="text-[11px] text-[#94A3B8]">
                        {mins === 0 ? 'Ngày nghỉ' : `${mins} phút (~${(mins / 60).toFixed(1)}h)`}
                      </p>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={240}
                      step={15}
                      value={mins}
                      onChange={(e) =>
                        setWeeklyTemplate((prev) => ({
                          ...prev,
                          [key]: Number(e.target.value),
                        }))
                      }
                      className="h-2 flex-1 accent-[#3B82F6]"
                    />
                    <div className="flex items-center gap-1.5">
                      {[0, 45, 60, 90, 120].map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() =>
                            setWeeklyTemplate((prev) => ({ ...prev, [key]: preset }))
                          }
                          className={`rounded-lg px-2 py-1 text-[11px] font-semibold transition-colors ${
                            mins === preset
                              ? 'bg-[#3B82F6] text-white'
                              : 'bg-[#1B202C] text-[#94A3B8] hover:text-white'
                          }`}
                        >
                          {preset === 0 ? 'Nghỉ' : `${preset}p`}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Footer controls */}
        <div className="mt-8 flex items-center justify-between gap-3 border-t border-white/10 pt-5">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => setStep((s) => (s === 3 ? 2 : 1))}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-[#0E1117] px-4 py-2.5 text-sm font-semibold text-[#CBD5E1] hover:bg-white/5 hover:text-white"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Quay lại</span>
            </button>
          ) : (
            <span />
          )}

          {step < 3 ? (
            <button
              type="button"
              onClick={() => setStep((s) => (s === 1 ? 2 : 3))}
              className="inline-flex items-center gap-2 rounded-xl bg-[#3B82F6] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#2563EB]"
            >
              <span>Tiếp theo</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              disabled={saving}
              onClick={() => void handleSubmit()}
              className="inline-flex items-center gap-2 rounded-xl bg-[#2EC492] px-6 py-2.5 text-sm font-bold text-[#0E1117] hover:bg-[#26B082] disabled:opacity-60"
            >
              {saving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Đang lưu...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  <span>{alreadyCompleted ? 'Lưu thay đổi' : 'Hoàn tất & Chọn môn học'}</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default OnboardingPage;
