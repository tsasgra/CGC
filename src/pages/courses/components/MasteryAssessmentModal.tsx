import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Calendar, Sparkles, X } from 'lucide-react';
import type { CourseData, MasteryLevel } from '../../../types/study';
import { countLessons, MASTERY_OPTIONS } from './coursesData';

interface MasteryAssessmentModalProps {
  course: CourseData | null;
  onClose: () => void;
}

export function MasteryAssessmentModal({
  course,
  onClose,
}: MasteryAssessmentModalProps) {
  const navigate = useNavigate();
  const [totalDays, setTotalDays] = useState(7);
  const [masteryMap, setMasteryMap] = useState<Record<string, MasteryLevel>>(
    {}
  );

  useEffect(() => {
    if (!course) return;
    setMasteryMap(
      Object.fromEntries(
        course.chapters.map((ch) => [ch.id, 'vague' as MasteryLevel])
      )
    );
  }, [course]);

  if (!course) return null;

  const handleStartRoadmap = () => {
    try {
      localStorage.setItem(
        'miulearn_selected_plan_config',
        JSON.stringify({
          course,
          totalDays,
          chapterMastery: masteryMap,
          updatedAt: new Date().toISOString(),
        })
      );
    } catch {
      // Ignore storage quota errors
    }
    onClose();
    navigate('/roadmap');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-white/10 bg-[#1B202C] p-6 shadow-2xl sm:p-7">
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              {course.aiGenerated ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#9B6BFF]/20 px-3 py-1 text-xs font-bold text-[#C4B5FD]">
                  <Sparkles className="h-3.5 w-3.5 text-[#9B6BFF]" />
                  <span>AI-generated</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#2EC492]/15 px-3 py-1 text-xs font-bold text-[#2EC492]">
                  <span className="h-2 w-2 rounded-full bg-[#2EC492]" />
                  <span>Có sẵn · HUST</span>
                </span>
              )}
              <span className="text-xs font-medium text-[#94A3B8]">
                {course.chapters.length} chương · {countLessons(course)} chủ đề
              </span>
            </div>
            <h2 className="mt-2 text-2xl font-extrabold text-white">
              {course.title}
            </h2>
            <p className="mt-1 text-sm text-[#94A3B8]">
              Tick mức độ hiểu từng chương để MiuLearn phân bổ thời lượng ôn thi
              tối ưu cho bạn.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 text-[#94A3B8] transition-colors hover:bg-white/5 hover:text-white"
            aria-label="Đóng"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Days Until Exam Selector */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/5 bg-[#0E1117] px-4 py-3.5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FCD34D]/15 text-[#FCD34D]">
              <Calendar className="h-4 w-4" />
            </div>
            <div>
              <p className="text-sm font-bold text-white">
                Số ngày ôn trước kỳ thi
              </p>
              <p className="text-xs text-[#94A3B8]">
                MiuLearn tự chừa ngày cuối để tổng ôn
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setTotalDays((d) => Math.max(3, d - 1))}
              className="flex h-8 w-8 items-center justify-center rounded-xl border border-white/10 bg-[#1B202C] font-bold text-white hover:bg-white/10"
            >
              -
            </button>
            <span className="min-w-[68px] text-center text-sm font-extrabold text-[#FCD34D]">
              {totalDays} ngày
            </span>
            <button
              type="button"
              onClick={() => setTotalDays((d) => Math.min(21, d + 1))}
              className="flex h-8 w-8 items-center justify-center rounded-xl border border-white/10 bg-[#1B202C] font-bold text-white hover:bg-white/10"
            >
              +
            </button>
          </div>
        </div>

        {/* Chapter Mastery Checklist */}
        <div className="mt-5 space-y-3">
          {course.chapters.map((chapter) => {
            const selected = masteryMap[chapter.id] ?? 'vague';
            return (
              <div
                key={chapter.id}
                className="rounded-2xl border border-white/5 bg-[#0E1117] p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-white">
                    {chapter.title}
                  </h3>
                  <span className="text-xs text-[#94A3B8]">
                    {chapter.lessons.length} chủ đề
                  </span>
                </div>

                <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {MASTERY_OPTIONS.map((opt) => {
                    const isActive = selected === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() =>
                          setMasteryMap((prev) => ({
                            ...prev,
                            [chapter.id]: opt.value,
                          }))
                        }
                        className={`rounded-xl border px-3 py-2 text-xs font-bold transition-all ${
                          isActive
                            ? opt.activeClass
                            : 'border-white/10 bg-[#1B202C] text-[#94A3B8] hover:border-white/20 hover:text-white'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer CTA */}
        <div className="mt-6 flex flex-wrap items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-white/10 bg-[#0E1117] px-4 py-2.5 text-sm font-semibold text-[#94A3B8] hover:text-white"
          >
            Để sau
          </button>
          <button
            type="button"
            onClick={handleStartRoadmap}
            className="inline-flex items-center gap-2 rounded-xl bg-[#3B82F6] px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#2563EB]"
          >
            <span>Tạo lộ trình ôn thi</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
