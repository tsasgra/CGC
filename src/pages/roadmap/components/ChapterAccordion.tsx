import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Check,
  ChevronDown,
  Flag,
  Play,
  RotateCcw,
  Sparkles,
  Star,
} from 'lucide-react';
import type { Chapter, ScheduledTask } from '../../../types/study';
import { formatMinutesToHours } from './roadmapStore';

interface ChapterAccordionProps {
  chapter: Chapter;
  chapterTasks: ScheduledTask[];
  isExpanded: boolean;
  isLast: boolean;
  activeLessonId: string | null;
  onToggleExpand: () => void;
  onOpenStudyTask: (task: ScheduledTask) => void;
  onOpenMakeupTask: (task: ScheduledTask) => void;
}

export function ChapterAccordion({
  chapter,
  chapterTasks,
  isExpanded,
  isLast,
  activeLessonId,
  onToggleExpand,
  onOpenStudyTask,
  onOpenMakeupTask,
}: ChapterAccordionProps) {
  const completedCount = chapterTasks.filter((t) => t.completed).length;
  const totalCount = chapterTasks.length;
  const totalMinutes = chapterTasks.reduce(
    (sum, t) => sum + t.estimatedMinutes,
    0
  );

  const status: 'completed' | 'in-progress' | 'not-started' =
    totalCount > 0 && completedCount === totalCount
      ? 'completed'
      : completedCount > 0 ||
          chapterTasks.some((t) => t.lessonId === activeLessonId)
        ? 'in-progress'
        : 'not-started';

  const statusBadge =
    status === 'completed'
      ? {
          text: 'Hoàn thành',
          className: 'bg-[#2EC492]/15 text-[#2EC492]',
        }
      : status === 'in-progress'
        ? {
            text: 'Đang học',
            className: 'bg-[#3B82F6]/15 text-[#60A5FA]',
          }
        : {
            text: 'Chưa học',
            className: 'bg-white/5 text-[#94A3B8]',
          };

  const checkpointTask =
    chapterTasks.find((t) => t.quizzes.length > 0) ?? chapterTasks[0];

  return (
    <div className="relative flex gap-4">
      {/* Vertical Timeline Rail */}
      <div className="flex flex-col items-center">
        <div
          className={`z-10 mt-5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 ${
            status === 'completed'
              ? 'border-[#2EC492] bg-[#2EC492] text-[#0E1117]'
              : status === 'in-progress'
                ? 'border-[#3B82F6] bg-[#3B82F6] text-white'
                : 'border-white/15 bg-[#1B202C] text-[#94A3B8]'
          }`}
        >
          {status === 'completed' ? (
            <Check className="h-4.5 w-4.5 stroke-[3]" />
          ) : status === 'in-progress' ? (
            <BookOpen className="h-4 w-4" />
          ) : (
            <Flag className="h-4 w-4" />
          )}
        </div>
        {!isLast && <div className="my-1 w-0.5 flex-1 bg-white/10" />}
      </div>

      {/* Chapter Card */}
      <div
        className={`mb-4 flex-1 overflow-hidden rounded-3xl border bg-[#1B202C] transition-colors ${
          status === 'in-progress'
            ? 'border-[#3B82F6]/40'
            : 'border-white/10'
        }`}
      >
        {/* Accordion Header */}
        <button
          type="button"
          onClick={onToggleExpand}
          className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-white/[0.02]"
        >
          <div className="min-w-0">
            <h3 className="text-base font-extrabold text-[#F8FAFC] sm:text-lg">
              {chapter.title}
            </h3>
            <p className="mt-0.5 text-xs text-[#94A3B8]">
              {completedCount}/{totalCount} chủ đề ·{' '}
              {formatMinutesToHours(totalMinutes)}
              {status === 'completed' ? ' · Đã đạt Checkpoint' : ''}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2.5">
            <span
              className={`rounded-full px-3 py-1 text-xs font-bold ${statusBadge.className}`}
            >
              {statusBadge.text}
            </span>
            <ChevronDown
              className={`h-4 w-4 text-[#94A3B8] transition-transform ${
                isExpanded ? 'rotate-180 text-white' : ''
              }`}
            />
          </div>
        </button>

        {/* Expanded Lesson List */}
        {isExpanded && (
          <div className="space-y-2.5 border-t border-white/5 px-5 pt-3 pb-5">
            {chapterTasks.map((task) => {
              const isCurrent = task.lessonId === activeLessonId;
              return (
                <div
                  key={task.id}
                  className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-4 py-3 transition-colors ${
                    isCurrent
                      ? 'border-[#3B82F6]/60 bg-[#3B82F6]/10'
                      : 'border-white/5 bg-[#0E1117]/75 hover:border-white/15'
                  }`}
                >
                  {/* Left: Status Icon + Title + Badges */}
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    {task.completed ? (
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#2EC492] text-[#0E1117]">
                        <Check className="h-3.5 w-3.5 stroke-[3]" />
                      </span>
                    ) : isCurrent ? (
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#3B82F6] text-white">
                        <Play className="h-3 w-3 fill-white" />
                      </span>
                    ) : (
                      <span className="h-6 w-6 shrink-0 rounded-full border-2 border-white/15 bg-[#1B202C]" />
                    )}

                    <div className="min-w-0">
                      <p
                        className={`text-sm font-semibold ${
                          task.completed
                            ? 'text-[#94A3B8] line-through'
                            : 'text-[#F8FAFC]'
                        }`}
                      >
                        {task.title}
                      </p>

                      {(task.isMakeup || task.needsReview) && (
                        <div className="mt-1 flex flex-wrap items-center gap-1.5">
                          {task.isMakeup && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-[#F45D32]/15 px-2 py-0.5 text-[11px] font-bold text-[#F45D32]">
                              <AlertTriangle className="h-3 w-3" />
                              <span>Bù bài</span>
                            </span>
                          )}
                          {task.needsReview && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-[#9B6BFF]/15 px-2 py-0.5 text-[11px] font-bold text-[#9B6BFF]">
                              <Sparkles className="h-3 w-3" />
                              <span>Cần ôn lại</span>
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Right: Duration + Actions */}
                  <div className="flex shrink-0 items-center gap-2">
                    <span className="text-xs font-medium text-[#94A3B8] tabular-nums">
                      {task.estimatedMinutes} phút
                    </span>

                    {!task.completed && (
                      <button
                        type="button"
                        onClick={() => onOpenMakeupTask(task)}
                        title="Đẩy bài sang ngày ít tải nhất và gắn nhãn Bù bài"
                        className="inline-flex items-center gap-1 rounded-xl border border-[#F45D32]/25 bg-[#F45D32]/10 px-2.5 py-1.5 text-xs font-bold text-[#F45D32] transition-colors hover:bg-[#F45D32]/20"
                      >
                        <RotateCcw className="h-3 w-3" />
                        <span>Bỏ lỡ</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => onOpenStudyTask(task)}
                      className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold transition-colors ${
                        isCurrent
                          ? 'bg-[#3B82F6] text-white hover:bg-blue-500'
                          : task.completed
                            ? 'border border-white/10 bg-[#1B202C] text-[#94A3B8] hover:text-white'
                            : 'border border-white/10 bg-[#1B202C] text-[#F8FAFC] hover:border-[#3B82F6]/50 hover:text-white'
                      }`}
                    >
                      <span>
                        {task.completed
                          ? 'Ôn lại'
                          : isCurrent
                            ? 'Học tiếp'
                            : 'Học'}
                      </span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}

            {/* Chapter Checkpoint Row */}
            {checkpointTask && (
              <div className="mt-2 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#9B6BFF]/25 bg-[#9B6BFF]/10 px-4 py-3">
                <div className="flex items-center gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#9B6BFF] text-white">
                    <Star className="h-3.5 w-3.5 fill-white" />
                  </span>
                  <span className="text-sm font-bold text-[#F8FAFC]">
                    Checkpoint {chapter.title.split('.')[0]} (Quiz kiểm tra nhanh)
                  </span>
                </div>

                <div className="flex items-center gap-2.5">
                  <span className="text-xs font-medium text-[#C4B5FD]">
                    15 phút
                  </span>
                  <button
                    type="button"
                    onClick={() => onOpenStudyTask(checkpointTask)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#9B6BFF] px-3.5 py-1.5 text-xs font-bold text-white transition-colors hover:bg-[#8B5CF6]"
                  >
                    <span>Làm bài</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
