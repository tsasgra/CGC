import { ArrowRight, BookOpen } from 'lucide-react';
import type { DashboardCourse } from '../types';

interface DailyBannerProps {
  studentName: string;
  activeCourse: DashboardCourse | null;
  nextCourse: DashboardCourse | null;
  onContinue: () => void;
  onBrowseCourses: () => void;
}

export function DailyBanner({
  studentName,
  activeCourse,
  nextCourse,
  onContinue,
  onBrowseCourses,
}: DailyBannerProps) {
  const hasCourses = Boolean(activeCourse);
  const hasNextSession = Boolean(nextCourse?.nextTopicTitle);

  const subtitle = !hasCourses
    ? 'Chưa có môn học nào. Chọn môn hoặc nhập tài liệu để tạo lộ trình ôn thi.'
    : hasNextSession && nextCourse
      ? `${nextCourse.name} · ${nextCourse.nextTopicTitle} · ${nextCourse.nextTopicMinutes ?? 45} phút`
      : 'Hôm nay bạn không còn bài cần học. Có thể xem lại lộ trình hoặc ôn tập thêm.';

  return (
    <div className="miu-daily-bar">
      <span className="miu-daily-icon" aria-hidden="true">
        <BookOpen size={22} />
      </span>

      <div className="miu-daily-copy">
        <h1>Chào {studentName}!</h1>
        <p>{subtitle}</p>
      </div>

      {hasCourses ? (
        <button type="button" className="miu-daily-btn" onClick={onContinue}>
          {hasNextSession ? 'Học tiếp' : 'Xem lộ trình'}
          <ArrowRight size={18} />
        </button>
      ) : (
        <button type="button" className="miu-daily-btn" onClick={onBrowseCourses}>
          Chọn môn học
          <ArrowRight size={18} />
        </button>
      )}
    </div>
  );
}
