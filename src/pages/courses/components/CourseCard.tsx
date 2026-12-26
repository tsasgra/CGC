import { ArrowRight, Sparkles, Trash2 } from 'lucide-react';
import { CourseArtwork } from './CourseArtwork';
import { countLessons, type CourseCardTheme, type CourseItem } from './coursesData';

interface CourseCardProps {
  item: CourseItem;
  onSelectCourse: (item: CourseItem) => void;
  onDeleteCourse: (courseId: string) => void;
}

const THEME_STYLES: Record<
  CourseCardTheme,
  {
    bannerBg: string;
    progressFill: string;
    ctaClass: string;
  }
> = {
  mint: {
    bannerBg: 'bg-[#2EC492]',
    progressFill: 'bg-[#2EC492]',
    ctaClass: 'bg-[#2EC492] text-[#0E1117] hover:bg-[#26B082]',
  },
  purple: {
    bannerBg: 'bg-[#9B6BFF]',
    progressFill: 'bg-[#9B6BFF]',
    ctaClass: 'bg-[#9B6BFF] text-white hover:bg-[#8B5CF6]',
  },
  blue: {
    bannerBg: 'bg-[#4A78FF]',
    progressFill: 'bg-[#4A78FF]',
    ctaClass: 'bg-[#3B82F6] text-white hover:bg-[#2563EB]',
  },
  yellow: {
    bannerBg: 'bg-[#FCD34D]',
    progressFill: 'bg-[#FCD34D]',
    ctaClass: 'bg-[#FCD34D] text-[#111827] hover:bg-[#FBBF24]',
  },
};

export function CourseCard({
  item,
  onSelectCourse,
  onDeleteCourse,
}: CourseCardProps) {
  const styles = THEME_STYLES[item.theme];
  const chapterCount = item.course.chapters.length;
  const lessonCount = countLessons(item.course);
  const isStarted = item.progress > 0;

  return (
    <article className="group flex flex-col overflow-hidden rounded-3xl border border-white/5 bg-[#1B202C] transition-transform duration-200 hover:-translate-y-1">
      {/* Compact Illustrated Bento Banner (~69% scale) */}
      <div className={`relative h-36 overflow-hidden ${styles.bannerBg}`}>
        <div className="absolute top-3 left-3 z-10">
          {item.course.aiGenerated ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#6D4AFF] px-2.5 py-0.5 text-[11px] font-bold text-white shadow-sm">
              <Sparkles className="h-3 w-3" />
              <span>AI-generated</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/95 px-2.5 py-0.5 text-[11px] font-bold text-[#111827] shadow-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-[#2EC492]" />
              <span>{item.badgeText}</span>
            </span>
          )}
        </div>

        <CourseArtwork variant={item.artwork} />
      </div>

      {/* Compact Dark Content Area */}
      <div className="flex flex-1 flex-col justify-between p-4">
        <div>
          <h2 className="text-base font-extrabold tracking-tight text-white">
            {item.course.title}
          </h2>
          <p className="mt-0.5 text-xs text-[#94A3B8]">
            {chapterCount} chương · {lessonCount} chủ đề
          </p>

          {/* Progress Bar */}
          <div className="mt-3.5 flex items-center gap-2.5">
            <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/10">
              <div
                className={`h-full rounded-full transition-all duration-300 ${styles.progressFill}`}
                style={{ width: `${item.progress}%` }}
              />
            </div>
            <span className="text-xs font-bold text-white tabular-nums">
              {item.progress}%
            </span>
          </div>
        </div>

        {/* Action Pill Button + Delete Button */}
        <div className="mt-4 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => onSelectCourse(item)}
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold transition-colors ${styles.ctaClass}`}
          >
            <span>{isStarted ? 'Học tiếp' : 'Bắt đầu'}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={() => onDeleteCourse(item.course.id)}
            title="Xóa môn học"
            aria-label={`Xóa môn ${item.course.title}`}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#F45D32]/25 bg-[#F45D32]/10 text-[#F45D32] transition-colors hover:bg-[#F45D32] hover:text-white"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </article>
  );
}
