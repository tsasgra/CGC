import { ArrowRight, Plus, RotateCcw } from 'lucide-react';
import type { CourseComputedMetrics, DashboardCourse } from '../types';
import { SubjectIcon } from './SubjectIcon';

interface CourseProgressCardProps {
  courses: DashboardCourse[];
  selectedCourseId: string;
  metricsByCourse: Record<string, CourseComputedMetrics>;
  onOpenCourse: (courseId: string) => void;
  onAddCourse: () => void;
  onRestoreDemo: () => void;
}

export function CourseProgressCard({
  courses,
  selectedCourseId,
  metricsByCourse,
  onOpenCourse,
  onAddCourse,
  onRestoreDemo,
}: CourseProgressCardProps) {
  return (
    <section className="miu-courses">
      <div className="miu-dash-row">
        <h2>Tiến độ môn học</h2>
        <button
          type="button"
          className="miu-dash-icon"
          aria-label="Thêm môn"
          onClick={onAddCourse}
        >
          <Plus size={20} />
        </button>
      </div>

      {courses.length === 0 ? (
        <div className="miu-empty-box">
          <p>Chưa có môn học nào trong danh sách ôn thi của bạn.</p>
          <div className="miu-empty-actions">
            <button type="button" className="miu-empty-btn" onClick={onAddCourse}>
              Chọn môn học
              <ArrowRight size={14} />
            </button>
            <button
              type="button"
              className="miu-empty-btn secondary"
              onClick={onRestoreDemo}
            >
              <RotateCcw size={14} />
              Dữ liệu mẫu
            </button>
          </div>
        </div>
      ) : (
        <div className="miu-courses-list">
          {courses.map((course) => {
            const metrics = metricsByCourse[course.id];
            const percent = metrics?.percent ?? 0;
            const showWarn = Boolean(metrics && (metrics.late || metrics.overdueCount > 0));

            return (
              <button
                key={course.id}
                type="button"
                className="miu-course-row"
                data-selected={course.id === selectedCourseId}
                onClick={() => onOpenCourse(course.id)}
              >
                <SubjectIcon id={course.id} name={course.name} />
                <b>{course.name}</b>
                <span className="miu-course-pct">{percent}%</span>
                <span className="miu-course-bar" aria-hidden="true">
                  <span style={{ width: `${percent}%` }} />
                </span>
                {showWarn && metrics && (
                  <strong className="miu-course-warn">
                    {metrics.overdueCount > 0
                      ? `${metrics.overdueCount} chủ đề quá hạn`
                      : 'Cần xếp lại lịch'}
                  </strong>
                )}
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
