import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Check,
  Plus,
  SlidersHorizontal,
  Trophy,
} from 'lucide-react';
import type { ScheduledTask } from '../../types/study';
import { rescheduleMissedTask } from '../../utils/scheduleEngine';
import { saveStudyPlan } from '../../services/supabase';
import {
  getCourseTasks,
  loadActiveRoadmapCourses,
  type ActiveRoadmapCourse,
} from './components/roadmapStore';
import { RoadmapHeroBanner } from './components/RoadmapHeroBanner';
import { ChapterAccordion } from './components/ChapterAccordion';
import { StudyQuizModal } from './components/StudyQuizModal';
import { MakeupModal } from './components/MakeupModal';

type FilterMode = 'all' | 'incomplete' | 'makeup';

const WEEK_DAYS = [
  { label: 'T2', done: true, isToday: false },
  { label: 'T3', done: true, isToday: false },
  { label: 'T4', done: true, isToday: false },
  { label: 'T5', done: true, isToday: false },
  { label: 'T6', done: true, isToday: false },
  { label: 'T7', done: false, isToday: true },
  { label: 'CN', done: false, isToday: false },
];

export function RoadmapPage() {
  const [courses, setCourses] = useState<ActiveRoadmapCourse[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCourseId, setActiveCourseId] = useState<string>('');
  const [expandedChapterIds, setExpandedChapterIds] = useState<
    Record<string, boolean>
  >({});
  const [showFilters, setShowFilters] = useState(false);
  const [filterMode, setFilterMode] = useState<FilterMode>('all');

  const [studyModalTask, setStudyModalTask] = useState<ScheduledTask | null>(
    null
  );
  const [makeupModalOpen, setMakeupModalOpen] = useState(false);
  const [makeupTargetTask, setMakeupTargetTask] =
    useState<ScheduledTask | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    void loadActiveRoadmapCourses().then((loaded) => {
      if (!mounted) return;
      setCourses(loaded);
      if (loaded.length > 0) {
        const first = loaded[0];
        setActiveCourseId(first.course.id);
        const tasks = getCourseTasks(first.days);
        const firstIncomplete = tasks.find((t) => !t.completed);
        const defaultChapterId =
          firstIncomplete?.chapterId ?? first.course.chapters[0]?.id;
        if (defaultChapterId) {
          setExpandedChapterIds({ [defaultChapterId]: true });
        }
      }
      setLoading(false);
    });
    return () => {
      mounted = false;
    };
  }, []);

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

  const handleCompleteTask = (taskId: string, passed: boolean) => {
    if (!activeCourse) return;
    const nextDays = activeCourse.days.map((day) => ({
      ...day,
      tasks: day.tasks.map((t) =>
        t.id === taskId
          ? { ...t, completed: passed, needsReview: !passed }
          : t
      ),
    }));

    setCourses((prev) =>
      prev.map((item) =>
        item.course.id === activeCourse.course.id
          ? { ...item, days: nextDays }
          : item
      )
    );

    void saveStudyPlan({
      course_title: activeCourse.course.title,
      total_days: activeCourse.daysLeft,
      chapter_mastery: Object.fromEntries(
        activeCourse.course.chapters.map((ch) => [ch.id, 'vague' as const])
      ),
      course_data: activeCourse.course,
      schedule_days: nextDays,
    });

    showToast(
      passed
        ? 'Đã hoàn thành bài học và cập nhật tiến độ!'
        : 'Đã gắn cờ Cần ôn lại cho bài học này.'
    );
  };

  const handleConfirmReschedule = (dayIndex: number, taskId: string) => {
    if (!activeCourse) return;
    const nextDays = rescheduleMissedTask(activeCourse.days, dayIndex, taskId);

    setCourses((prev) =>
      prev.map((item) =>
        item.course.id === activeCourse.course.id
          ? { ...item, days: nextDays }
          : item
      )
    );

    void saveStudyPlan({
      course_title: activeCourse.course.title,
      total_days: activeCourse.daysLeft,
      chapter_mastery: Object.fromEntries(
        activeCourse.course.chapters.map((ch) => [ch.id, 'vague' as const])
      ),
      course_data: activeCourse.course,
      schedule_days: nextDays,
    });

    showToast('Đã dời bài sang ngày ít tải nhất và gắn nhãn Bù bài!');
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center text-sm text-[#94A3B8]">
        Đang tải lộ trình học tập...
      </div>
    );
  }

  // Empty State when no courses added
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
          Hãy chọn môn có sẵn hoặc tải đề cương để AI tự động chia lộ trình ôn
          thi theo ngày thi của bạn.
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
  const makeupCount = allCourseTasks.filter(
    (t) => t.isMakeup && !t.completed
  ).length;
  const reviewDayTask =
    activeCourse.days
      .flatMap((d) => d.tasks)
      .find((t) => t.isReviewDayTask) ?? nextActiveTask;

  const todayDateStr = (() => {
    const now = new Date();
    const dd = String(now.getDate()).padStart(2, '0');
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    return `${dd}/${mm}`;
  })();

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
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
        {/* Left Column (8 cols): Learning Roadmap Timeline */}
        <section className="lg:col-span-8">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-extrabold tracking-tight text-white">
              Lộ trình học tập
            </h2>

            <button
              type="button"
              onClick={() => setShowFilters((v) => !v)}
              className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-bold transition-colors ${
                showFilters
                  ? 'border-[#3B82F6] bg-[#3B82F6]/15 text-white'
                  : 'border-white/10 bg-[#1B202C] text-[#CBD5E1] hover:border-white/20 hover:text-white'
              }`}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>Cá nhân hóa</span>
            </button>
          </div>

          {/* Optional Personalization Filter Strip */}
          {showFilters && (
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-white/10 bg-[#1B202C] px-4 py-3">
              <div className="flex flex-wrap items-center gap-2">
                {(
                  [
                    { id: 'all', label: 'Tất cả bài học' },
                    { id: 'incomplete', label: 'Chưa hoàn thành' },
                    { id: 'makeup', label: `Cần bù bài (${makeupCount})` },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setFilterMode(tab.id)}
                    className={`rounded-xl px-3 py-1.5 text-xs font-bold transition-colors ${
                      filterMode === tab.id
                        ? 'bg-[#3B82F6] text-white'
                        : 'bg-[#0E1117] text-[#94A3B8] hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => {
                  setMakeupTargetTask(null);
                  setMakeupModalOpen(true);
                }}
                className="text-xs font-bold text-[#F45D32] hover:underline"
              >
                + Xử lý bài trễ hạn
              </button>
            </div>
          )}

          {/* Vertical Chapter Timeline */}
          <div>
            {activeCourse.course.chapters.map((chapter, idx) => {
              const rawTasks = allCourseTasks.filter(
                (t) => t.chapterId === chapter.id
              );
              const filteredTasks = rawTasks.filter((t) => {
                if (filterMode === 'incomplete') return !t.completed;
                if (filterMode === 'makeup') return t.isMakeup && !t.completed;
                return true;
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
                  onOpenStudyTask={(task) => setStudyModalTask(task)}
                  onOpenMakeupTask={(task) => {
                    setMakeupTargetTask(task);
                    setMakeupModalOpen(true);
                  }}
                />
              );
            })}
          </div>

          {/* Final Checkpoint Banner */}
          <div className="mt-2 flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[#FCD34D]/35 bg-[#1B202C] p-5">
            <div className="flex items-start gap-3.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#FCD34D]/15 text-[#FCD34D]">
                <Trophy className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-[#FCD34D]">
                  Kiểm tra tổng hợp (Final Checkpoint)
                </h3>
                <p className="mt-0.5 text-xs text-[#94A3B8]">
                  Giả lập đề thi toàn khóa · Chấm mức độ sẵn sàng & tạo lại lịch
                  ôn phần yếu
                </p>
              </div>
            </div>

            {reviewDayTask && (
              <button
                type="button"
                onClick={() => setStudyModalTask(reviewDayTask)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#FCD34D] px-4 py-2.5 text-xs font-extrabold text-[#111827] transition-colors hover:bg-[#FBBF24]"
              >
                <span>Xem đánh giá</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </section>

        {/* Right Column (4 cols): Tuần này + Hôm nay & Lịch thi */}
        <aside className="space-y-6 lg:col-span-4">
          {/* Card 1: Tuần này + Hôm nay + Bù bài */}
          <div className="rounded-3xl border border-white/10 bg-[#1B202C] p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-extrabold text-white">
                Tuần này · {todayDateStr}
              </h2>
              <span className="rounded-full bg-[#2EC492]/15 px-2.5 py-0.5 text-xs font-bold text-[#2EC492]">
                5/7 ngày
              </span>
            </div>

            {/* 7-Day Strip T2 -> CN */}
            <div className="mt-4 grid grid-cols-7 gap-1.5 text-center">
              {WEEK_DAYS.map((d) => (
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

            {/* Hôm nay Box */}
            <div className="mt-5">
              <p className="mb-2 text-xs font-bold tracking-wide text-[#94A3B8] uppercase">
                Hôm nay học gì
              </p>
              {nextActiveTask ? (
                <button
                  type="button"
                  onClick={() => setStudyModalTask(nextActiveTask)}
                  className="w-full rounded-2xl border border-[#3B82F6]/40 bg-[#0E1117] p-4 text-left transition-colors hover:border-[#3B82F6] hover:bg-[#131A29]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#60A5FA]">
                      {activeCourse.course.title}
                    </span>
                    {nextActiveTask.isMakeup && (
                      <span className="rounded-full bg-[#F45D32]/15 px-2 py-0.5 text-[10px] font-bold text-[#F45D32]">
                        Bù bài
                      </span>
                    )}
                  </div>
                  <p className="mt-1.5 text-sm font-extrabold text-white">
                    {nextActiveTask.title}
                  </p>
                  <p className="mt-1 text-xs text-[#94A3B8]">
                    {nextActiveTask.estimatedMinutes} phút ·{' '}
                    {nextActiveTask.isMakeup ? 'Ưu tiên bù bài' : 'Đúng tiến độ'}
                  </p>
                </button>
              ) : (
                <div className="rounded-2xl border border-[#2EC492]/30 bg-[#2EC492]/10 p-4 text-xs font-bold text-[#2EC492]">
                  Đã hoàn thành tất cả bài học của môn này!
                </div>
              )}
            </div>

            {/* Coral Makeup / Overdue Quick Card */}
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

          {/* Card 2: Lịch thi (Added Courses Only — Click to Switch) */}
          <div className="rounded-3xl border border-white/10 bg-[#1B202C] p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-extrabold text-white">
                Lịch thi sắp tới
              </h2>
              <Link
                to="/courses"
                className="text-xs font-bold text-[#60A5FA] hover:underline"
              >
                + Thêm môn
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

      {/* Modals */}
      <StudyQuizModal
        task={studyModalTask}
        onClose={() => setStudyModalTask(null)}
        onCompleteTask={handleCompleteTask}
      />

      <MakeupModal
        isOpen={makeupModalOpen}
        initialTask={makeupTargetTask}
        days={activeCourse.days}
        onClose={() => setMakeupModalOpen(false)}
        onConfirmReschedule={handleConfirmReschedule}
      />
    </div>
  );
}

export default RoadmapPage;
