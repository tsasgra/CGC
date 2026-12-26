import type { CourseData, MasteryLevel } from '../types/study';

interface OnboardingProps {
  course: CourseData;
  chapterMastery: Record<string, MasteryLevel>;
  totalDays: number;
  onChangeMastery: (chapterId: string, level: MasteryLevel) => void;
  onChangeTotalDays: (days: number) => void;
  onGeneratePlan: () => void;
}

const MASTERY_OPTIONS: { value: MasteryLevel; label: string }[] = [
  { value: 'unknown', label: 'Chưa biết' },
  { value: 'forgot', label: 'Đã quên' },
  { value: 'vague', label: 'Mơ hồ' },
  { value: 'solid', label: 'Vững' },
];

export function Onboarding({
  course,
  chapterMastery,
  totalDays,
  onChangeMastery,
  onChangeTotalDays,
  onGeneratePlan,
}: OnboardingProps) {
  return (
    <section className="mx-auto max-w-3xl space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Thiết lập lộ trình ôn thi</h2>
        <p className="mt-1 text-sm text-slate-600">
          Đánh giá mức độ hiểu của bạn ở từng chương môn <strong>{course.title}</strong> để tự động
          phân bổ thời lượng ôn phù hợp.
        </p>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <label className="block text-sm font-semibold text-slate-800">
          Số ngày ôn thi còn lại: <span className="text-indigo-600">{totalDays} ngày</span>
        </label>
        <input
          type="range"
          min={2}
          max={14}
          value={totalDays}
          onChange={(e) => onChangeTotalDays(Number(e.target.value))}
          className="mt-2 w-full accent-indigo-600"
        />
      </div>

      <div className="space-y-3">
        {course.chapters.map((chapter) => {
          const current = chapterMastery[chapter.id] ?? 'vague';
          return (
            <div
              key={chapter.id}
              className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs"
            >
              <p className="text-sm font-semibold text-slate-900">{chapter.title}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {MASTERY_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => onChangeMastery(chapter.id, opt.value)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                      current === opt.value
                        ? 'bg-indigo-600 text-white'
                        : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      <button
        type="button"
        onClick={onGeneratePlan}
        className="w-full rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-indigo-700"
      >
        Tạo lịch ôn thi ngay
      </button>
    </section>
  );
}
