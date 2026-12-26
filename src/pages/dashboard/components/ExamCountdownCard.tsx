import { ArrowRight, ChevronDown, Pencil } from 'lucide-react';
import { countdownLabel } from '../dashboardData';
import type {
  CourseComputedMetrics,
  DashboardCourse,
  DashboardCoursePlan,
} from '../types';

interface ExamCountdownCardProps {
  courses: DashboardCourse[];
  plans: Record<string, DashboardCoursePlan>;
  metricsByCourse: Record<string, CourseComputedMetrics>;
  selectedExamCourseId: string;
  onSelectExamCourse: (courseId: string) => void;
  onEditExam: (courseId: string) => void;
  onOpenRoadmap: (courseId: string) => void;
  onBrowseCourses: () => void;
}

export function ExamCountdownCard({
  courses,
  plans,
  metricsByCourse,
  selectedExamCourseId,
  onSelectExamCourse,
  onEditExam,
  onOpenRoadmap,
  onBrowseCourses,
}: ExamCountdownCardProps) {
  const ordered = [...courses].sort((a, b) =>
    (plans[a.id]?.examDate ?? '').localeCompare(plans[b.id]?.examDate ?? ''),
  );

  const examCourse =
    ordered.find((c) => c.id === selectedExamCourseId) ??
    ordered.find((c) => (metricsByCourse[c.id]?.examDays ?? -1) >= 0) ??
    ordered[0] ??
    null;

  if (!examCourse || !plans[examCourse.id]) {
    return (
      <section className="miu-countdown">
        <div className="miu-dash-row">
          <div className="miu-dash-select">
            <span className="px-4 py-2 text-xs font-bold text-[#111827]">Chưa có lịch thi</span>
          </div>
        </div>

        <div className="miu-exam-trip">
          <div className="miu-tear-off">
            <span>NGÀY THI</span>
            <b>--</b>
            ----
          </div>
          <svg viewBox="0 0 270 90" aria-hidden="true" fill="none">
            <path
              d="M0 62C40 80 109 2 129 37S66 66 129 60Q169 59 207 27"
              stroke="white"
              strokeWidth="3"
              strokeDasharray="6 6"
            />
            <path
              d="m196 17 67 -10 -38 59 -3 -28Z"
              fill="white"
              stroke="#192644"
              strokeWidth="3"
              strokeLinejoin="round"
            />
            <path
              d="m263 7-41 31-11 12-3-23Z"
              fill="#9ad7ff"
              stroke="#192644"
              strokeWidth="3"
              strokeLinejoin="round"
            />
          </svg>
          <div className="miu-days-left">
            <span className="miu-days-left-text">Chưa đặt</span>
          </div>
        </div>

        <div className="miu-exam-bottom">
          <h2>Đếm ngược đến ngày thi</h2>
          <button type="button" className="miu-exam-cta" onClick={onBrowseCourses}>
            Chọn môn để đặt ngày thi
            <ArrowRight size={16} />
          </button>
        </div>
      </section>
    );
  }

  const examDate = plans[examCourse.id].examDate;
  const metrics = metricsByCourse[examCourse.id];
  const remaining = metrics?.examDays ?? 0;

  const heading =
    remaining > 0
      ? 'Đếm ngược đến ngày thi'
      : remaining === 0
        ? 'Hôm nay là ngày thi!'
        : 'Kỳ thi đã kết thúc';

  const ctaText =
    remaining < 0
      ? 'Xem lại lộ trình'
      : metrics?.late
        ? 'Cần điều chỉnh lịch ôn'
        : metrics && metrics.remainingTopics > 0
          ? `Còn ${metrics.remainingTopics} chủ đề · Xem lịch ôn`
          : 'Đã hoàn thành lộ trình';

  return (
    <section className="miu-countdown">
      <div className="miu-dash-row">
        <div className="miu-dash-select">
          <select
            value={examCourse.id}
            aria-label="Môn đếm ngược"
            onChange={(e) => onSelectExamCourse(e.target.value)}
          >
            {courses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          <ChevronDown size={16} aria-hidden="true" />
        </div>

        <button
          type="button"
          className="miu-dash-icon"
          aria-label="Chỉnh ngày thi"
          onClick={() => onEditExam(examCourse.id)}
        >
          <Pencil size={17} />
        </button>
      </div>

      <div className="miu-exam-trip">
        <div className="miu-tear-off">
          <span>THÁNG {Number(examDate.slice(5, 7))}</span>
          <b>{examDate.slice(-2)}</b>
          {examDate.slice(0, 4)}
        </div>

        <svg viewBox="0 0 270 90" aria-hidden="true" fill="none">
          <path
            d="M0 62C40 80 109 2 129 37S66 66 129 60Q169 59 207 27"
            stroke="white"
            strokeWidth="3"
            strokeDasharray="6 6"
          />
          <path
            d="m196 17 67 -10 -38 59 -3 -28Z"
            fill="white"
            stroke="#192644"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <path
            d="m263 7-41 31-11 12-3-23Z"
            fill="#9ad7ff"
            stroke="#192644"
            strokeWidth="3"
            strokeLinejoin="round"
          />
        </svg>

        <div className="miu-days-left">
          {remaining > 0 ? (
            <>
              <b>{remaining}</b>
              <span>ngày nữa</span>
            </>
          ) : (
            <span className="miu-days-left-text">{countdownLabel(remaining)}</span>
          )}
        </div>
      </div>

      <div className="miu-exam-bottom">
        <h2>{heading}</h2>
        <button
          type="button"
          className="miu-exam-cta"
          onClick={() => onOpenRoadmap(examCourse.id)}
        >
          {ctaText}
          <ArrowRight size={16} />
        </button>
      </div>
    </section>
  );
}
