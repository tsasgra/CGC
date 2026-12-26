import { ArrowRight, ChevronDown, Minus, Plus } from 'lucide-react';
import goalMascot from '../assets/goal.webp';
import type { DashboardCourse } from '../types';

interface GoalCardProps {
  courses: DashboardCourse[];
  activeCourse: DashboardCourse | null;
  goalScore: number;
  onSelectCourse: (courseId: string) => void;
  onChangeGoal: (nextGoal: number) => void;
  onOpenRoadmap: () => void;
  onBrowseCourses: () => void;
}

export function GoalCard({
  courses,
  activeCourse,
  goalScore,
  onSelectCourse,
  onChangeGoal,
  onOpenRoadmap,
  onBrowseCourses,
}: GoalCardProps) {
  const hasCourses = Boolean(activeCourse && courses.length > 0);

  return (
    <section className="miu-goal">
      {hasCourses && activeCourse ? (
        <div className="miu-dash-select">
          <select
            value={activeCourse.id}
            aria-label="Môn đặt mục tiêu"
            onChange={(e) => onSelectCourse(e.target.value)}
          >
            {courses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          <ChevronDown size={16} aria-hidden="true" />
        </div>
      ) : (
        <div className="miu-dash-select">
          <span className="px-4 py-2 text-xs font-bold text-[#111827]">Chưa chọn môn</span>
        </div>
      )}

      <div className="miu-goal-main">
        <h2>Mục tiêu điểm thi</h2>
        {hasCourses ? (
          <>
            <div className="miu-dash-score">
              <output>{goalScore.toFixed(1)}</output>
              <span>/ 10</span>
            </div>
            <div className="miu-goal-buttons">
              <button
                type="button"
                aria-label="Giảm mục tiêu"
                disabled={goalScore <= 0.5}
                onClick={() => onChangeGoal(Math.max(0.5, Math.round((goalScore - 0.5) * 10) / 10))}
              >
                <Minus size={19} />
              </button>
              <button
                type="button"
                aria-label="Tăng mục tiêu"
                disabled={goalScore >= 10}
                onClick={() => onChangeGoal(Math.min(10, Math.round((goalScore + 0.5) * 10) / 10))}
              >
                <Plus size={19} />
              </button>
            </div>
          </>
        ) : (
          <p className="mt-2 max-w-[13.5rem] text-sm leading-relaxed font-medium text-[#111827]/80">
            Thêm môn học đầu tiên để đặt mục tiêu điểm và lịch ôn thi.
          </p>
        )}
      </div>

      {hasCourses ? (
        <button type="button" className="miu-dash-cta" onClick={onOpenRoadmap}>
          Xem lộ trình
          <ArrowRight size={17} />
        </button>
      ) : (
        <button type="button" className="miu-dash-cta" onClick={onBrowseCourses}>
          Chọn môn học
          <ArrowRight size={17} />
        </button>
      )}

      <img src={goalMascot} alt="Miu bay trên cuốn sách" className="miu-goal-mascot" />
    </section>
  );
}
