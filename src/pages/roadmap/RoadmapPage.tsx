import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CalendarDays,
  Check,
  Clock,
  Layers,
  Plus,
  RotateCcw,
  Sparkles,
  Trophy,
} from 'lucide-react';
import type { ScheduledTask } from '../../types/study';
import {
  rescheduleTopicToLightestFutureDay,
  SUPABASE_DATA_UPDATED_EVENT,
} from '../../services/supabaseData';
import {
  getCourseTasks,
  getTaskCategory,
  loadActiveRoadmapPayload,
  type ActiveRoadmapCourse,
} from './components/roadmapStore';
import { RoadmapHeroBanner } from './components/RoadmapHeroBanner';
import { ChapterAccordion } from './components/ChapterAccordion';
import { MakeupModal } from './components/MakeupModal';

type ViewMode = 'by-day' | 'by-chapter';
type FilterMode = 'all' | 'new' | 'review' | 'makeup';

const WEEKDAY_LABELS = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'] as const;

function buildLiveWeekDays(activityDates: Set<string>) {
  const now = new Date();
  const todayIso = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  const jsDay = now.getDay();
  const mondayOffset = (jsDay + 6) % 7;

  return WEEKDAY_LABELS.map((label, idx) => {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - mondayOffset + idx, 12, 0, 0);
    const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    return {
      label,
      done: activityDates.has(iso),
      isToday: iso === todayIso,
    };
  });
}

export function RoadmapPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const requestedCourseId = searchParams.get('courseId');
  const [courses, setCourses] = useState<ActiveRoadmapCourse[]>([]);
  const [activityDates, setActivityDates] = useState<Set<string>>(() => new Set());
  const [loading, setLoading] = useState(true);
  const [activeCourseId, setActiveCourseId] = useState<string>('');
  const [viewMode, setViewMode] = useState<ViewMode>('by-day');
  const [filterMode, setFilterMode] = useState<FilterMode>('all');
  const [expandedChapterIds, setExpandedChapterIds] = useState<
    Record<string, boolean>
  >({});

  const [makeupModalOpen, setMakeupModalOpen] = useState(false);
  const [makeupTargetTask, setMakeupTargetTask] =
    useState<ScheduledTask | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    const load = () => {
      void loadActiveRoadmapPayload().then((payload) => {
        if (!mounted) return;
        setCourses(payload.courses);
        setActivityDates(payload.activityDates);
        if (payload.courses.length > 0) {
          const target =
            (requestedCourseId &&
              payload.courses.find((c) => c.course.id === requestedCourseId)) ||
            payload.courses[0];
          setActiveCourseId((prev) => {
            if (requestedCourseId && payload.courses.some((c) => c.course.id === requestedCourseId)) {
              return requestedCourseId;
            }
            return payload.courses.some((c) => c.course.id === prev) ? prev : target.course.id;
          });
          const tasks = getCourseTasks(target.days);
          const firstIncomplete = tasks.find((t) => !t.completed);
          const defaultChapterId =
            firstIncomplete?.chapterId ?? target.course.chapters[0]?.id;
          if (defaultChapterId) {
            setExpandedChapterIds({ [defaultChapterId]: true });
          }
        }
        setLoading(false);
      });
    };
    load();
    window.addEventListener(SUPABASE_DATA_UPDATED_EVENT, load);
    return () => {
      mounted = false;
      window.removeEventListener(SUPABASE_DATA_UPDATED_EVENT, load);
    };
  }, [requestedCourseId]);

  const activeCourse = useMemo(
    () =>
      courses.find((c) => c.course.id === activeCourseId) ?? courses[0] ?? null,
    [courses, activeCourseId]
  );

  const handleSelectCourse = (courseId: string) => {
    setActiveCourseId(courseId);
    const nextCourse = courses.find((c) => c.course.id === courseId);
    if (nextCourse) {
      const tasks = getCourseTasks(nextCourse.days);
      const firstIncomplete = tasks.find((t) => !t.completed);
      const chId =
        firstIncomplete?.chapterId ?? nextCourse.course.chapters[0]?.id;
      setExpandedChapterIds(chId ? { [chId]: true } : {});
    }
    setFilterMode('all');
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 3200);
  };

  const openLearnTopic = (task: ScheduledTask) => {
    if (!activeCourse) return;
    if (task.isReviewDayTask) {
      navigate('/practice');
      return;
    }
    navigate(`/learn/${activeCourse.course.id}/${task.id}`);
  };

  const handleConfirmReschedule = async (_dayIndex: number, taskId: string) => {
    if (!activeCourse) return;
    const newDate = await rescheduleTopicToLightestFutureDay(
      activeCourse.course.id,
      taskId
    );
    if (newDate) {
      const formatted = newDate.split('-').reverse().join('/');
      showToast(`Đã dời bài sang ngày ${formatted} (ít tải nhất) và lưu lên Supabase!`);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center text-sm text-[#94A3B8]">
        Đang tải lộ trình học tập...
      </div>
    );
  }

  if (!activeCourse) {
    return (
      <div className="flex min-h-[65vh] flex-col items-center justify-center rounded-3xl border border-dashed border-white/15 bg-[#1B202C]/50 p-10 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#3B82F6]/15 text-[#60A5FA]">
          <BookOpen className="h-7 w-7" />
        </div>
        <h1 className="mt-4 text-xl font-extrabold text-white">
          Chưa có môn học nào trong lộ trình
        </h1>
        <p className="mt-2 max-w-md text-sm text-[#94A3B8]">
          Hãy chọn môn Giải tích I hoặc Đại số để bắt đầu lộ trình ôn thi của
          bạn.
        </p>
        <Link
          to="/courses"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#3B82F6] px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-blue-500"
        >
          <Plus className="h-4 w-4" />
          <span>Thêm môn học đầu tiên</span>
        </Link>
      </div>
    );
  }

  const allCourseTasks = getCourseTasks(activeCourse.days);
  const nextActiveTask =
    allCourseTasks.find((t) => !t.completed) ?? allCourseTasks[0] ?? null;
  const makeupCount = activeCourse.days
    .flatMap((d) => d.tasks)
    .filter((t) => t.isMakeup && !t.completed).length;

  const todayDateStr = (() => {
    const now = new Date();
    const dd = String(now.getDate()).padStart(2, '0');
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    return `${dd}/${mm}`;
  })();

  const weekDays = buildLiveWeekDays(activityDates);
  const doneWeekDaysCount = weekDays.filter((d) => d.done).length;

  return (
    <div className="space-y-6">
      {toastMessage && (
        <div className="fixed right-6 bottom-6 z-50 rounded-2xl border border-[#2EC492]/40 bg-[#1B202C] px-4 py-3 text-sm font-bold text-[#2EC492] shadow-2xl">
          {toastMessage}
        </div>
      )}

      {/* 1. Hero Banner */}
      <RoadmapHeroBanner
        courses={courses}
        activeCourse={activeCourse}
        onSelectCourse={handleSelectCourse}
      />

      {/* 2. Main 2-Column Layout */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Column (8 cols) */}
        <section className="lg:col-span-8">
          {/* Header + View Switcher + Task Type Filters */}
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-extrabold tracking-tight text-white">
              Lộ trình học tập
            </h2>

            <div className="flex items-center rounded-xl border border-white/10 bg-[#1B202C] p-1">
              <button
                type="button"
                onClick={() => setViewMode('by-day')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                  viewMode === 'by-day'
                    ? 'bg-[#3B82F6] text-white'
                    : 'text-[#94A3B8] hover:text-white'
                }`}
              >
                <CalendarDays className="h-3.5 w-3.5" />
                <span>Theo từng ngày</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('by-chapter')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                  viewMode === 'by-chapter'
                    ? 'bg-[#3B82F6] text-white'
                    : 'text-[#94A3B8] hover:text-white'
                }`}
              >
                <Layers className="h-3.5 w-3.5" />
                <span>Theo chương</span>
              </button>
            </div>
          </div>

          {/* Task Type Filter Pills */}
          <div className="mb-4 flex flex-wrap items-center gap-2">
            {(
              [
                { id: 'all', label: 'Tất cả', activeClass: 'bg-white text-[#0E1117]' },
                { id: 'new', label: 'Học mới', activeClass: 'bg-[#3B82F6] text-white' },
                { id: 'review', label: 'Ôn tập', activeClass: 'bg-[#9B6BFF] text-white' },
                {
                  id: 'makeup',
                  label: `Bù bài (${makeupCount})`,
                  activeClass: 'bg-[#F45D32] text-white',
                },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilterMode(f.id)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
                  filterMode === f.id
                    ? f.activeClass
                    : 'border border-white/10 bg-[#1B202C] text-[#94A3B8] hover:text-white'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          {/* VIEW 1: Day-by-Day Schedule (Thứ & Ngày cụ thể) */}
          {viewMode === 'by-day' ? (
            <div className="space-y-4">
              {activeCourse.days.map((day) => {
                const visibleTasks = day.tasks.filter((task) => {
                  if (filterMode === 'all') return true;
                  return getTaskCategory(task).type === filterMode;
                });

                if (visibleTasks.length === 0) return null;

                const isToday = day.dayIndex === 0;
                const completedInDay = visibleTasks.filter((t) => t.completed).length;

                return (
                  <div
                    key={day.dayIndex}
                    className={`rounded-3xl border bg-[#1B202C] p-5 ${
                      isToday ? 'border-[#3B82F6]/50' : 'border-white/10'
                    }`}
                  >
                    {/* Day Header */}
                    <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`inline-flex h-8 items-center rounded-xl px-3 text-xs font-extrabold ${
                            isToday
                              ? 'bg-[#3B82F6] text-white'
                              : day.isReviewDay
                                ? 'bg-[#9B6BFF]/20 text-[#C4B5FD]'
                                : 'bg-[#0E1117] text-[#F8FAFC]'
                          }`}
                        >
                          {day.dateLabel}
                        </span>
                        {isToday && (
                          <span className="rounded-full bg-[#3B82F6]/15 px-2.5 py-0.5 text-[11px] font-bold text-[#60A5FA]">
                            Hôm nay
                          </span>
                        )}
                        {day.isReviewDay && (
                          <span className="rounded-full bg-[#FCD34D]/15 px-2.5 py-0.5 text-[11px] font-bold text-[#FCD34D]">
                            Ngày tổng ôn
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-3 text-xs text-[#94A3B8]">
                        <span>
                          {completedInDay}/{visibleTasks.length} hoàn thành
                        </span>
                        <span className="inline-flex items-center gap-1 font-semibold text-[#CBD5E1]">
                          <Clock className="h-3.5 w-3.5" />
                          {day.totalMinutes} phút
                        </span>
                      </div>
                    </div>

                    {/* Tasks inside the day */}
                    <div className="space-y-2.5">
                      {visibleTasks.map((task) => {
                        const cat = getTaskCategory(task);
                        return (
                          <div
                            key={task.id}
                            onClick={() => openLearnTopic(task)}
                            className={`group flex cursor-pointer flex-wrap items-center justify-between gap-3 rounded-2xl border bg-[#0E1117]/85 px-4 py-3.5 transition-all hover:border-[#3B82F6]/60 hover:bg-[#131B2E] ${cat.accentBorder}`}
                          >
                            <div className="flex min-w-0 flex-1 items-center gap-3">
                              {task.completed ? (
                                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#2EC492] text-[#0E1117]">
                                  <Check className="h-3.5 w-3.5 stroke-[3]" />
                                </span>
                              ) : (
                                <span
                                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${cat.badgeClass}`}
                                >
                                  {cat.type === 'review' ? (
                                    <Sparkles className="h-3.5 w-3.5" />
                                  ) : cat.type === 'makeup' ? (
                                    <AlertTriangle className="h-3.5 w-3.5" />
                                  ) : (
                                    <BookOpen className="h-3.5 w-3.5" />
                                  )}
                                </span>
                              )}

                              <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span
                                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${cat.badgeClass}`}
                                  >
                                    {cat.label}
                                  </span>
                                  <span className="truncate text-xs text-[#94A3B8]">
                                    {task.chapterTitle}
                                  </span>
                                </div>
                                <p
                                  className={`mt-1 text-sm font-bold ${
                                    task.completed
                                      ? 'text-[#94A3B8] line-through'
                                      : 'text-[#F8FAFC] group-hover:text-white'
                                  }`}
                                >
                                  {task.title}
                                </p>
                              </div>
                            </div>

                            <div
                              className="flex shrink-0 items-center gap-2"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <span className="text-xs font-medium text-[#94A3B8] tabular-nums">
                                {task.estimatedMinutes} phút
                              </span>

                              {!task.completed && !task.isReviewDayTask && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setMakeupTargetTask(task);
                                    setMakeupModalOpen(true);
                                  }}
                                  className="inline-flex items-center gap-1 rounded-xl border border-[#F45D32]/25 bg-[#F45D32]/10 px-2.5 py-1.5 text-xs font-bold text-[#F45D32] transition-colors hover:bg-[#F45D32]/20"
                                >
                                  <RotateCcw className="h-3 w-3" />
                                  <span>Bỏ lỡ</span>
                                </button>
                              )}

                              <button
                                type="button"
                                onClick={() => openLearnTopic(task)}
                                className="inline-flex items-center gap-1.5 rounded-xl bg-[#3B82F6] px-3.5 py-1.5 text-xs font-bold text-white transition-colors hover:bg-blue-500"
                              >
                                <span>
                                  {task.completed
                                    ? 'Ôn lại'
                                    : task.isReviewDayTask
                                      ? 'Luyện đề'
                                      : 'Học tiếp'}
                                </span>
                                <ArrowRight className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            /* VIEW 2: By Chapter Accordion */
            <div>
              {activeCourse.course.chapters.map((chapter, idx) => {
                const rawTasks = allCourseTasks.filter(
                  (t) => t.chapterId === chapter.id
                );
                const filteredTasks = rawTasks.filter((t) => {
                  if (filterMode === 'all') return true;
                  return getTaskCategory(t).type === filterMode;
                });

                if (filterMode !== 'all' && filteredTasks.length === 0) {
                  return null;
                }

                return (
                  <ChapterAccordion
                    key={chapter.id}
                    chapter={chapter}
                    chapterTasks={filteredTasks}
                    isExpanded={Boolean(expandedChapterIds[chapter.id])}
                    isLast={idx === activeCourse.course.chapters.length - 1}
                    activeLessonId={nextActiveTask?.lessonId ?? null}
                    onToggleExpand={() =>
                      setExpandedChapterIds((prev) => ({
                        ...prev,
                        [chapter.id]: !prev[chapter.id],
                      }))
                    }
                    onOpenStudyTask={openLearnTopic}
                    onOpenMakeupTask={(task) => {
                      setMakeupTargetTask(task);
                      setMakeupModalOpen(true);
                    }}
                  />
                );
              })}
            </div>
          )}

          {/* Final Checkpoint Banner -> links to /practice */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[#FCD34D]/35 bg-[#1B202C] p-5">
            <div className="flex items-start gap-3.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#FCD34D]/15 text-[#FCD34D]">
                <Trophy className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-[#FCD34D]">
                  Kiểm tra tổng hợp (Final Checkpoint)
                </h3>
                <p className="mt-0.5 text-xs text-[#94A3B8]">
                  Giả lập đề thi toàn khóa · Làm Quiz nhanh, đề mẫu hoặc đề tự
                  luận AI
                </p>
              </div>
            </div>

            <Link
              to="/practice"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#FCD34D] px-4 py-2.5 text-xs font-extrabold text-[#111827] transition-colors hover:bg-[#FBBF24]"
            >
              <span>Vào phòng Ôn tập</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </section>

        {/* Right Column (4 cols) */}
        <aside className="space-y-6 lg:col-span-4">
          {/* Card 1: Tuần này + Hôm nay + Bù bài */}
          <div className="rounded-3xl border border-white/10 bg-[#1B202C] p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-extrabold text-white">
                Tuần này · {todayDateStr}
              </h2>
              <span className="rounded-full bg-[#2EC492]/15 px-2.5 py-0.5 text-xs font-bold text-[#2EC492]">
                {doneWeekDaysCount}/7 ngày
              </span>
            </div>

            <div className="mt-4 grid grid-cols-7 gap-1.5 text-center">
              {weekDays.map((d) => (
                <div key={d.label} className="flex flex-col items-center gap-1.5">
                  <div
                    className={`flex h-9 w-9 items-center justify-center rounded-full text-xs font-bold ${
                      d.isToday
                        ? 'bg-[#3B82F6] text-white ring-2 ring-[#3B82F6]/40'
                        : d.done
                          ? 'bg-[#2EC492]/15 text-[#2EC492]'
                          : 'bg-[#0E1117] text-[#64748B]'
                    }`}
                  >
                    {d.done ? <Check className="h-4 w-4 stroke-[3]" /> : d.label}
                  </div>
                  <span
                    className={`text-[11px] font-semibold ${
                      d.isToday ? 'text-[#60A5FA]' : 'text-[#94A3B8]'
                    }`}
                  >
                    {d.label}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-5">
              <p className="mb-2 text-xs font-bold tracking-wide text-[#94A3B8] uppercase">
                Hôm nay học gì
              </p>
              {nextActiveTask ? (
                <button
                  type="button"
                  onClick={() => openLearnTopic(nextActiveTask)}
                  className="w-full rounded-2xl border border-[#3B82F6]/40 bg-[#0E1117] p-4 text-left transition-colors hover:border-[#3B82F6] hover:bg-[#131A29]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#60A5FA]">
                      {activeCourse.course.title}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${getTaskCategory(nextActiveTask).badgeClass}`}
                    >
                      {getTaskCategory(nextActiveTask).label}
                    </span>
                  </div>
                  <p className="mt-1.5 text-sm font-extrabold text-white">
                    {nextActiveTask.title}
                  </p>
                  <p className="mt-1 text-xs text-[#94A3B8]">
                    {nextActiveTask.estimatedMinutes} phút · Nhấn để vào học ngay
                  </p>
                </button>
              ) : (
                <div className="rounded-2xl border border-[#2EC492]/30 bg-[#2EC492]/10 p-4 text-xs font-bold text-[#2EC492]">
                  Đã hoàn thành tất cả bài học của môn này!
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                setMakeupTargetTask(nextActiveTask);
                setMakeupModalOpen(true);
              }}
              className="mt-3.5 w-full rounded-2xl border border-[#F45D32]/35 bg-[#F45D32]/10 p-4 text-left transition-colors hover:bg-[#F45D32]/15"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-sm font-extrabold text-[#FF8A65]">
                  <AlertTriangle className="h-4 w-4 text-[#F45D32]" />
                  <span>Xử lý trễ hạn / Bù bài</span>
                </span>
                {makeupCount > 0 && (
                  <span className="rounded-full bg-[#F45D32] px-2 py-0.5 text-[11px] font-bold text-white">
                    {makeupCount}
                  </span>
                )}
              </div>
              <p className="mt-1 text-xs leading-relaxed text-[#FFD1B8]/85">
                Đẩy bài bỏ lỡ sang ngày tương lai ít tải nhất và tự động cân
                bằng lịch ôn.
              </p>
            </button>
          </div>

          {/* Card 2: Lịch thi (ONLY Giải tích I & Đại số) */}
          <div className="rounded-3xl border border-white/10 bg-[#1B202C] p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-extrabold text-white">
                Lịch thi sắp tới
              </h2>
              <Link
                to="/courses"
                className="text-xs font-bold text-[#60A5FA] hover:underline"
              >
                Xem môn học
              </Link>
            </div>

            <div className="mt-4 space-y-2.5">
              {courses.map((item) => {
                const isSelected = item.course.id === activeCourse.course.id;
                return (
                  <button
                    key={item.course.id}
                    type="button"
                    onClick={() => handleSelectCourse(item.course.id)}
                    className={`flex w-full items-center justify-between gap-3 rounded-2xl border p-3 text-left transition-all ${
                      isSelected
                        ? 'border-[#3B82F6] bg-[#3B82F6]/15'
                        : 'border-white/5 bg-[#0E1117] hover:border-white/15'
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-lg font-extrabold ${item.symbolBg} ${item.symbolColor}`}
                      >
                        {item.symbol}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-white">
                          {item.course.title}
                        </p>
                        <p className="text-xs text-[#94A3B8]">
                          {item.examDateLabel}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-bold tabular-nums ${
                        isSelected
                          ? 'bg-[#3B82F6] text-white'
                          : 'bg-white/5 text-[#CBD5E1]'
                      }`}
                    >
                      {item.daysLeft} ngày
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </aside>
      </div>

      {/* Makeup Modal */}
      <MakeupModal
        isOpen={makeupModalOpen}
        initialTask={makeupTargetTask}
        days={activeCourse.days}
        onClose={() => setMakeupModalOpen(false)}
        onConfirmReschedule={(dayIdx, tId) => void handleConfirmReschedule(dayIdx, tId)}
      />
    </div>
  );
}

export default RoadmapPage;
