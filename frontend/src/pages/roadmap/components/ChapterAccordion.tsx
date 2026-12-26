import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Check,
  ChevronDown,
  Flag,
  Flame,
  Play,
  RotateCcw,
  Sparkles,
  Star,
} from 'lucide-react';
import type {
  RoadmapChapterDTO,
  RoadmapCheckpointDTO,
  RoadmapTopicDTO,
} from '../../../services/api';
import { formatMinutesToHours } from './roadmapStore';

interface ChapterAccordionProps {
  chapter: RoadmapChapterDTO;
  visibleTopics: RoadmapTopicDTO[];
  isExpanded: boolean;
  isLast: boolean;
  activeTopicId: string | null;
  onToggleExpand: () => void;
  onOpenTopic: (topic: RoadmapTopicDTO) => void;
  onOpenMakeupTopic: (topic: RoadmapTopicDTO) => void;
  onRestoreTopic: (topic: RoadmapTopicDTO) => void;
  onOpenCheckpoint: (checkpoint: RoadmapCheckpointDTO) => void;
}

function formatShortDate(iso?: string | null): string {
  if (!iso) return '';
  const parts = iso.slice(0, 10).split('-');
  if (parts.length !== 3) return iso;
  return `${parts[2]}/${parts[1]}`;
}

export function ChapterAccordion({
  chapter,
  visibleTopics,
  isExpanded,
  isLast,
  activeTopicId,
  onToggleExpand,
  onOpenTopic,
  onOpenMakeupTopic,
  onRestoreTopic,
  onOpenCheckpoint,
}: ChapterAccordionProps) {
  const completedCount = chapter.completedCount;
  const totalCount = chapter.totalCount;
  const totalMinutes =
    chapter.totalEstimatedMinutes ||
    visibleTopics.reduce((sum, t) => sum + (t.estimatedMinutes || 35), 0);

  const status: 'completed' | 'in-progress' | 'not-started' =
    totalCount > 0 && completedCount === totalCount
      ? 'completed'
      : completedCount > 0 || visibleTopics.some((t) => t.id === activeTopicId)
        ? 'in-progress'
        : 'not-started';

  const statusBadge =
    status === 'completed'
      ? { text: 'Hoàn thành', className: 'bg-[#2EC492]/15 text-[#2EC492]' }
      : status === 'in-progress'
        ? { text: 'Đang học', className: 'bg-[#3B82F6]/15 text-[#60A5FA]' }
        : { text: 'Chưa học', className: 'bg-white/5 text-[#94A3B8]' };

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
            <Check className="h-4 w-4 stroke-[3]" />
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
          status === 'in-progress' ? 'border-[#3B82F6]/40' : 'border-white/10'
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
              {completedCount}/{totalCount} chủ đề · {formatMinutesToHours(totalMinutes)}
              {chapter.chapterCheckpoint?.bestScorePercent != null
                ? ` · Checkpoint ${chapter.chapterCheckpoint.bestScorePercent}%`
                : ''}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2.5">
            <span className={`rounded-full px-3 py-1 text-xs font-bold ${statusBadge.className}`}>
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
            {visibleTopics.map((topic) => {
              const isCompleted = topic.status === 'completed';
              const isSkipped = topic.status === 'skipped';
              const isNeedsReview = topic.status === 'needs_review';
              const isCurrent = topic.id === activeTopicId && !isCompleted && !isSkipped;

              return (
                <div
                  key={topic.id}
                  className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-4 py-3 transition-colors ${
                    isSkipped
                      ? 'border-white/5 bg-[#0E1117]/40 opacity-65'
                      : isCurrent
                        ? 'border-[#3B82F6]/60 bg-[#3B82F6]/10'
                        : 'border-white/5 bg-[#0E1117]/75 hover:border-white/15'
                  }`}
                >
                  {/* Left: Status Icon + Title + Badges */}
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    {isCompleted ? (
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
                          isCompleted || isSkipped
                            ? 'text-[#94A3B8] line-through'
                            : 'text-[#F8FAFC]'
                        }`}
                      >
                        {topic.code ? `${topic.code}. ` : ''}
                        {topic.title}
                      </p>

                      <div className="mt-1 flex flex-wrap items-center gap-1.5">
                        {topic.scheduledDate && !isSkipped && (
                          <span className="rounded-full bg-white/5 px-2 py-0.5 text-[10px] font-semibold text-[#94A3B8]">
                            Lịch: {formatShortDate(topic.scheduledDate)}
                          </span>
                        )}
                        {topic.isExamFocus && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#FCD34D]/15 px-2 py-0.5 text-[10px] font-bold text-[#FCD34D]">
                            <Flame className="h-2.5 w-2.5" />
                            <span>Trọng tâm thi</span>
                          </span>
                        )}
                        {topic.overdue && !isCompleted && !isSkipped && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#F45D32]/15 px-2 py-0.5 text-[10px] font-bold text-[#F45D32]">
                            <AlertTriangle className="h-2.5 w-2.5" />
                            <span>Quá hạn</span>
                          </span>
                        )}
                        {isNeedsReview && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#9B6BFF]/15 px-2 py-0.5 text-[10px] font-bold text-[#C4B5FD]">
                            <Sparkles className="h-2.5 w-2.5" />
                            <span>Cần ôn lại</span>
                          </span>
                        )}
                        {isSkipped && (
                          <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-bold text-[#94A3B8]">
                            Đã bỏ qua
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Right: Duration + Actions */}
                  <div className="flex shrink-0 items-center gap-2">
                    <span className="text-xs font-medium text-[#94A3B8] tabular-nums">
                      {topic.estimatedMinutes} phút
                    </span>

                    {isSkipped ? (
                      <button
                        type="button"
                        onClick={() => onRestoreTopic(topic)}
                        className="inline-flex items-center gap-1 rounded-xl border border-[#2EC492]/30 bg-[#2EC492]/10 px-3 py-1.5 text-xs font-bold text-[#2EC492] transition-colors hover:bg-[#2EC492]/20"
                      >
                        <RotateCcw className="h-3 w-3" />
                        <span>Khôi phục</span>
                      </button>
                    ) : (
                      <>
                        {!isCompleted && (
                          <button
                            type="button"
                            onClick={() => onOpenMakeupTopic(topic)}
                            title="Dời lịch học bù hoặc bỏ qua chủ đề này"
                            className="inline-flex items-center gap-1 rounded-xl border border-[#F45D32]/25 bg-[#F45D32]/10 px-2.5 py-1.5 text-xs font-bold text-[#F45D32] transition-colors hover:bg-[#F45D32]/20"
                          >
                            <RotateCcw className="h-3 w-3" />
                            <span>Bỏ lỡ</span>
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => onOpenTopic(topic)}
                          className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold transition-colors ${
                            isCurrent
                              ? 'bg-[#3B82F6] text-white hover:bg-blue-500'
                              : isCompleted
                                ? 'border border-white/10 bg-[#1B202C] text-[#94A3B8] hover:text-white'
                                : 'border border-white/10 bg-[#1B202C] text-[#F8FAFC] hover:border-[#3B82F6]/50 hover:text-white'
                          }`}
                        >
                          <span>
                            {isCompleted
                              ? 'Ôn lại'
                              : isCurrent
                                ? 'Học tiếp'
                                : 'Học'}
                          </span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}

            {/* Chapter Checkpoint Row */}
            {chapter.chapterCheckpoint && (
              <div className="mt-2 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#9B6BFF]/25 bg-[#9B6BFF]/10 px-4 py-3">
                <div className="flex items-center gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#9B6BFF] text-white">
                    <Star className="h-3.5 w-3.5 fill-white" />
                  </span>
                  <div>
                    <span className="text-sm font-bold text-[#F8FAFC]">
                      {chapter.chapterCheckpoint.title}
                    </span>
                    <p className="text-[11px] text-[#C4B5FD]">
                      {chapter.chapterCheckpoint.durationMinutes} phút
                      {chapter.chapterCheckpoint.questionCount
                        ? ` · ${chapter.chapterCheckpoint.questionCount} câu`
                        : ''}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    onOpenCheckpoint({ ...chapter.chapterCheckpoint!, type: 'chapter' })
                  }
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#9B6BFF] px-3.5 py-1.5 text-xs font-bold text-white transition-colors hover:bg-[#8B5CF6]"
                >
                  <span>Làm Checkpoint</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
