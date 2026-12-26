import { ArrowRight, Calendar, SlidersHorizontal, Sparkles, Trash2 } from 'lucide-react';
import { CourseArtwork } from './CourseArtwork';
import type { CourseCardTheme } from './coursesData';

export interface BackendCourseCardItem {
  id: string;
  title: string;
  symbol: string;
  accentColor: string;
  mode?: string;
  examDateTime: string;
  daysUntilExam: number;
  dailyStudyMinutes?: number;
  progressPercent: number;
  chapterCount?: number;
  topicCount?: number;
  theme: CourseCardTheme;
  artwork: 'calculus' | 'linear-algebra' | 'ai';
  badgeText: string;
  aiGenerated: boolean;
}

interface CourseCardProps {
  item: BackendCourseCardItem;
  onOpenRoadmap: (courseId: string) => void;
  onAssessCourse: (courseId: string) => void;
  onDeleteCourse?: (courseId: string, title: string) => void;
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
  onOpenRoadmap,
  onAssessCourse,
  onDeleteCourse,
}: CourseCardProps) {
  const styles = THEME_STYLES[item.theme];
  const isStarted = item.progressPercent > 0;

  return (
    <article className="group flex flex-col overflow-hidden rounded-3xl border border-white/5 bg-[#1B202C] transition-transform duration-200 hover:-translate-y-1">
      {/* Compact Illustrated Bento Banner */}
      <div className={`relative h-36 overflow-hidden ${styles.bannerBg}`}>
        <div className="absolute top-3 left-3 z-10">
          {item.aiGenerated ? (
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

        {onDeleteCourse && (
          <button
            type="button"
            title="Xóa môn học"
            onClick={(e) => {
              e.stopPropagation();
              onDeleteCourse(item.id, item.title);
            }}
            className="absolute top-3 right-3 z-10 flex h-7 w-7 items-center justify-center rounded-full bg-black/35 text-white/85 opacity-0 backdrop-blur-xs transition-all group-hover:opacity-100 hover:bg-[#F45D32] hover:text-white"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        )}

        <CourseArtwork variant={item.artwork} />
      </div>

      {/* Compact Dark Content Area */}
      <div className="flex flex-1 flex-col justify-between p-4">
        <div>
          <h2 className="truncate text-base font-extrabold tracking-tight text-white">
            {item.title}
          </h2>
          <p className="mt-0.5 flex items-center gap-1.5 text-xs text-[#94A3B8]">
            <Calendar className="h-3.5 w-3.5 shrink-0 text-[#FCD34D]" />
            <span>
              {item.daysUntilExam >= 0
                ? `Còn ${item.daysUntilExam} ngày thi`
                : 'Đã qua ngày thi'}
            </span>
            {item.topicCount ? <span>· {item.topicCount} chủ đề</span> : null}
          </p>

          {/* Progress Bar */}
          <div className="mt-3.5 flex items-center gap-2.5">
            <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/10">
              <div
                className={`h-full rounded-full transition-all duration-300 ${styles.progressFill}`}
                style={{ width: `${Math.min(100, Math.max(0, item.progressPercent))}%` }}
              />
            </div>
            <span className="text-xs font-bold text-white tabular-nums">
              {item.progressPercent}%
            </span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-4 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => onOpenRoadmap(item.id)}
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold transition-colors ${styles.ctaClass}`}
          >
            <span>{isStarted ? 'Học tiếp' : 'Vào lộ trình'}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            title="Kiểm tra chẩn đoán & điều chỉnh lộ trình"
            onClick={() => onAssessCourse(item.id)}
            className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-[#0E1117] px-2.5 py-1.5 text-[11px] font-semibold text-[#94A3B8] transition-colors hover:border-white/25 hover:text-white"
          >
            <SlidersHorizontal className="h-3 w-3" />
            <span>Diagnostic</span>
          </button>
        </div>
      </div>
    </article>
  );
}
