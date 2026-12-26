import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Check,
  Loader2,
  Plus,
  SlidersHorizontal,
  Trophy,
} from 'lucide-react';
import {
  courseApi,
  roadmapApi,
  type RoadmapResponse,
  type RoadmapTopicDTO,
  type UserCourseSummary,
} from '../../services/api';
import { RoadmapHeroBanner } from './components/RoadmapHeroBanner';
import { ChapterAccordion } from './components/ChapterAccordion';
import { StudyQuizModal, type StudyModalTarget } from './components/StudyQuizModal';
import { MakeupModal } from './components/MakeupModal';

type FilterMode = 'all' | 'incomplete' | 'overdue';

function formatShortIsoDate(iso?: string): string {
  if (!iso) return '—';
  const [y, m, d] = iso.slice(0, 10).split('-');
  if (!y || !m || !d) return iso;
  return `${d}/${m}/${y}`;
}

export function RoadmapPage() {
  const location = useLocation();
  const routeCourseId = (location.state as { courseId?: string } | null)?.courseId;

  const [courses, setCourses] = useState<UserCourseSummary[]>([]);
  const [activeCourseId, setActiveCourseId] = useState<string>('');
  const [roadmap, setRoadmap] = useState<RoadmapResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingRoadmap, setLoadingRoadmap] = useState(false);

  const [expandedChapterIds, setExpandedChapterIds] = useState<Record<string, boolean>>({});
  const [showFilters, setShowFilters] = useState(false);
  const [filterMode, setFilterMode] = useState<FilterMode>('all');

  const [modalTarget, setModalTarget] = useState<StudyModalTarget | null>(null);
  const [makeupModalOpen, setMakeupModalOpen] = useState(false);
  const [makeupTargetTopic, setMakeupTargetTopic] = useState<RoadmapTopicDTO | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 3600);
  }, []);

  const fetchRoadmapForCourse = useCallback(async (courseId: string, expandDefault = false) => {
    setLoadingRoadmap(true);
    try {
      let data = await roadmapApi.get(courseId, 'chapter');
      // If course exists in draft state without materialized topics yet, generate roadmap automatically
      if (!data.chapters?.length) {
        const gen = await roadmapApi.generate(courseId, { assessmentMode: 'self_assess' });
        data = gen.roadmap;
      }
      setRoadmap(data);
      if (expandDefault && data.chapters?.length) {
        const firstIncomplete = data.chapters.find((ch) =>
          (ch.topics || []).some((t) => t.status !== 'completed' && t.status !== 'skipped'),
        );
        const defaultId = firstIncomplete?.id ?? data.chapters[0]?.id;
        if (defaultId) {
          setExpandedChapterIds({ [defaultId]: true });
        }
      }
    } catch {
      setRoadmap(null);
    } finally {
      setLoadingRoadmap(false);
    }
  }, []);

  // Load user's courses and resolve active course (honoring location.state.courseId)
  useEffect(() => {
    let active = true;
    setLoading(true);
    void courseApi
      .list()
      .then(async (res) => {
        if (!active) return;
        const list = res.courses || [];
        setCourses(list);
        if (list.length === 0) {
          setActiveCourseId('');
          setRoadmap(null);
          return;
        }
        const preferred =
          (routeCourseId && list.find((c) => c.id === routeCourseId)?.id) ||
          list[0].id;
        setActiveCourseId(preferred);
        await fetchRoadmapForCourse(preferred, true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [routeCourseId, fetchRoadmapForCourse]);

  const handleSelectCourse = (courseId: string) => {
    setActiveCourseId(courseId);
    setFilterMode('all');
    void fetchRoadmapForCourse(courseId, true);
  };

  const refreshActiveCourse = useCallback(
    async (msg?: string) => {
      if (msg) showToast(msg);
      if (!activeCourseId) return;
      const [listRes] = await Promise.all([
        courseApi.list().catch(() => null),
        fetchRoadmapForCourse(activeCourseId, false),
      ]);
      if (listRes?.courses) {
        setCourses(listRes.courses);
      }
    },
    [activeCourseId, fetchRoadmapForCourse, showToast],
  );

  const handleRestoreTopic = async (topic: RoadmapTopicDTO) => {
    if (!activeCourseId) return;
    try {
      await roadmapApi.restoreTopic(activeCourseId, topic.id);
      await refreshActiveCourse(`Đã khôi phục chủ đề "${topic.title}" vào lộ trình!`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Không thể khôi phục chủ đề.');
    }
  };

  const allTopics = useMemo(
    () => (roadmap?.chapters || []).flatMap((ch) => ch.topics || []),
    [roadmap],
  );

  const nextActiveTopic = useMemo(() => {
    const firstTodayId = roadmap?.todayTasks?.find(
      (t) => t.status !== 'completed' && t.status !== 'skipped',
    )?.topicId;
    if (firstTodayId) {
      const matched = allTopics.find((t) => t.id === firstTodayId);
      if (matched) return matched;
    }
    return (
      allTopics.find((t) => t.status !== 'completed' && t.status !== 'skipped') ??
      allTopics[0] ??
      null
    );
  }, [roadmap, allTopics]);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 text-sm text-[#94A3B8]">
        <Loader2 className="h-7 w-7 animate-spin text-[#3B82F6]" />
        <span>Đang tải lộ trình học tập từ Backend...</span>
      </div>
    );
  }

  // Empty State when no courses added
  if (!activeCourseId || !roadmap) {
    return (
      <div className="flex min-h-[65vh] flex-col items-center justify-center rounded-3xl border border-dashed border-white/15 bg-[#1B202C]/50 p-10 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#3B82F6]/15 text-[#60A5FA]">
          <BookOpen className="h-7 w-7" />
        </div>
        <h1 className="mt-4 text-xl font-extrabold text-white">
          Chưa có môn học nào trong lộ trình
        </h1>
        <p className="mt-2 max-w-md text-sm text-[#94A3B8]">
          Hãy chọn môn có sẵn hoặc tải đề cương PDF/DOCX để AI tự động chia lộ trình ôn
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

  const overdueCount = roadmap.overdueTopics?.length ?? 0;
  const completedDaysInWeek = (roadmap.weekStrip || []).filter(
    (d) => d.status === 'completed',
  ).length;

  const now = new Date();
  const todayIso = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  const todayDateStr = `${String(now.getDate()).padStart(2, '0')}/${String(now.getMonth() + 1).padStart(2, '0')}`;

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
        roadmap={roadmap}
        onSelectCourse={handleSelectCourse}
      />

      {/* 2. Main 2-Column Layout */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Column (8 cols): Learning Roadmap Timeline */}
        <section className="lg:col-span-8">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-extrabold tracking-tight text-white">
                Lộ trình học tập
              </h2>
              {loadingRoadmap && <Loader2 className="h-4 w-4 animate-spin text-[#3B82F6]" />}
            </div>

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
              <span>Bộ lọc & Quá hạn</span>
            </button>
          </div>

          {/* Filter Strip */}
          {showFilters && (
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-white/10 bg-[#1B202C] px-4 py-3">
              <div className="flex flex-wrap items-center gap-2">
                {(
                  [
                    { id: 'all', label: 'Tất cả bài học' },
                    { id: 'incomplete', label: 'Chưa hoàn thành' },
                    { id: 'overdue', label: `Quá hạn (${overdueCount})` },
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
                  setMakeupTargetTopic(null);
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
            {roadmap.chapters.map((chapter, idx) => {
              const filteredTopics = (chapter.topics || []).filter((t) => {
                if (filterMode === 'incomplete') {
                  return t.status !== 'completed' && t.status !== 'skipped';
                }
                if (filterMode === 'overdue') {
                  return t.overdue && t.status !== 'completed' && t.status !== 'skipped';
                }
                return true;
              });

              if (filterMode !== 'all' && filteredTopics.length === 0) {
                return null;
              }

              return (
                <ChapterAccordion
                  key={chapter.id}
                  chapter={chapter}
                  visibleTopics={filteredTopics}
                  isExpanded={Boolean(expandedChapterIds[chapter.id])}
                  isLast={idx === roadmap.chapters.length - 1}
                  activeTopicId={nextActiveTopic?.id ?? null}
                  onToggleExpand={() =>
                    setExpandedChapterIds((prev) => ({
                      ...prev,
                      [chapter.id]: !prev[chapter.id],
                    }))
                  }
                  onOpenTopic={(topic) => setModalTarget({ kind: 'topic', topic })}
                  onOpenMakeupTopic={(topic) => {
                    setMakeupTargetTopic(topic);
                    setMakeupModalOpen(true);
                  }}
                  onRestoreTopic={(topic) => void handleRestoreTopic(topic)}
                  onOpenCheckpoint={(checkpoint) =>
                    setModalTarget({ kind: 'checkpoint', checkpoint })
                  }
                />
              );
            })}
          </div>

          {/* Final Checkpoint Banner */}
          {roadmap.finalCheckpoint && (
            <div className="mt-2 flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[#FCD34D]/35 bg-[#1B202C] p-5">
              <div className="flex items-start gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#FCD34D]/15 text-[#FCD34D]">
                  <Trophy className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-[#FCD34D]">
                    {roadmap.finalCheckpoint.title || 'Kiểm tra tổng hợp (Final Checkpoint)'}
                  </h3>
                  <p className="mt-0.5 text-xs text-[#94A3B8]">
                    {roadmap.finalCheckpoint.durationMinutes} phút · Chấm Readiness Score & tạo lộ trình ôn tập phần yếu
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  setModalTarget({
                    kind: 'checkpoint',
                    checkpoint: { ...roadmap.finalCheckpoint!, type: 'final' },
                  })
                }
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#FCD34D] px-4 py-2.5 text-xs font-extrabold text-[#111827] transition-colors hover:bg-[#FBBF24]"
              >
                <span>Làm bài thi thử</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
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
                {completedDaysInWeek}/{roadmap.weekStrip?.length || 7} ngày
              </span>
            </div>

            {/* Live 7-Day Strip from Backend */}
            <div className="mt-4 grid grid-cols-7 gap-1.5 text-center">
              {(roadmap.weekStrip || []).map((d) => {
                const isToday = d.date === todayIso;
                const isDone = d.status === 'completed';
                const isOverdue = d.status === 'overdue';
                return (
                  <div key={d.date} className="flex flex-col items-center gap-1.5">
                    <div
                      title={`${d.date} · Đã xếp: ${d.scheduledMinutes} phút (${d.status})`}
                      className={`flex h-9 w-9 items-center justify-center rounded-full text-xs font-bold ${
                        isToday
                          ? 'bg-[#3B82F6] text-white ring-2 ring-[#3B82F6]/40'
                          : isDone
                            ? 'bg-[#2EC492]/15 text-[#2EC492]'
                            : isOverdue
                              ? 'bg-[#F45D32]/20 text-[#F45D32]'
                              : 'bg-[#0E1117] text-[#64748B]'
                      }`}
                    >
                      {isDone ? <Check className="h-4 w-4 stroke-[3]" /> : d.dayLabel}
                    </div>
                    <span
                      className={`text-[11px] font-semibold ${
                        isToday ? 'text-[#60A5FA]' : 'text-[#94A3B8]'
                      }`}
                    >
                      {d.dayLabel}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Hôm nay Box */}
            <div className="mt-5">
              <p className="mb-2 text-xs font-bold tracking-wide text-[#94A3B8] uppercase">
                Hôm nay học gì
              </p>
              {nextActiveTopic && nextActiveTopic.status !== 'completed' ? (
                <button
                  type="button"
                  onClick={() => setModalTarget({ kind: 'topic', topic: nextActiveTopic })}
                  className="w-full rounded-2xl border border-[#3B82F6]/40 bg-[#0E1117] p-4 text-left transition-colors hover:border-[#3B82F6] hover:bg-[#131A29]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#60A5FA]">
                      {roadmap.course.title}
                    </span>
                    {nextActiveTopic.overdue && (
                      <span className="rounded-full bg-[#F45D32]/15 px-2 py-0.5 text-[10px] font-bold text-[#F45D32]">
                        Quá hạn
                      </span>
                    )}
                  </div>
                  <p className="mt-1.5 text-sm font-extrabold text-white">
                    {nextActiveTopic.title}
                  </p>
                  <p className="mt-1 text-xs text-[#94A3B8]">
                    {nextActiveTopic.estimatedMinutes} phút ·{' '}
                    {nextActiveTopic.status === 'needs_review' ? 'Cần ôn lại' : 'Nhấn để học & làm Quiz'}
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
                setMakeupTargetTopic(null);
                setMakeupModalOpen(true);
              }}
              className="mt-3.5 w-full rounded-2xl border border-[#F45D32]/35 bg-[#F45D32]/10 p-4 text-left transition-colors hover:bg-[#F45D32]/15"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-sm font-extrabold text-[#FF8A65]">
                  <AlertTriangle className="h-4 w-4 text-[#F45D32]" />
                  <span>Xử lý trễ hạn / Bù bài</span>
                </span>
                {overdueCount > 0 && (
                  <span className="rounded-full bg-[#F45D32] px-2 py-0.5 text-[11px] font-bold text-white">
                    {overdueCount}
                  </span>
                )}
              </div>
              <p className="mt-1 text-xs leading-relaxed text-[#FFD1B8]/85">
                Đẩy bài sang ngày mai, chọn ngày tịnh tiến dây chuyền hoặc bỏ qua có kiểm tra tiên quyết.
              </p>
            </button>
          </div>

          {/* Card 2: Lịch thi sắp tới */}
          <div className="rounded-3xl border border-white/10 bg-[#1B202C] p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-extrabold text-white">Lịch thi sắp tới</h2>
              <Link to="/courses" className="text-xs font-bold text-[#60A5FA] hover:underline">
                + Thêm môn
              </Link>
            </div>

            <div className="mt-4 space-y-2.5">
              {courses.map((item) => {
                const isSelected = item.id === activeCourseId;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectCourse(item.id)}
                    className={`flex w-full items-center justify-between gap-3 rounded-2xl border p-3 text-left transition-all ${
                      isSelected
                        ? 'border-[#3B82F6] bg-[#3B82F6]/15'
                        : 'border-white/5 bg-[#0E1117] hover:border-white/15'
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-lg font-extrabold"
                        style={{
                          backgroundColor: `${item.accentColor || '#3B82F6'}25`,
                          color: item.accentColor || '#60A5FA',
                        }}
                      >
                        {item.symbol || '✦'}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-white">{item.title}</p>
                        <p className="text-xs text-[#94A3B8]">
                          {formatShortIsoDate(item.examDateTime)}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-bold tabular-nums ${
                        isSelected ? 'bg-[#3B82F6] text-white' : 'bg-white/5 text-[#CBD5E1]'
                      }`}
                    >
                      {Math.max(0, item.daysUntilExam)} ngày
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
        courseId={activeCourseId}
        target={modalTarget}
        onClose={() => setModalTarget(null)}
        onRoadmapUpdated={(msg) => void refreshActiveCourse(msg)}
        onJumpToTopic={(topicId) => {
          const found = allTopics.find((t) => t.id === topicId);
          if (found) setModalTarget({ kind: 'topic', topic: found });
        }}
      />

      <MakeupModal
        courseId={activeCourseId}
        isOpen={makeupModalOpen}
        initialTopic={makeupTargetTopic}
        topics={allTopics}
        onClose={() => setMakeupModalOpen(false)}
        onSuccess={(msg) => void refreshActiveCourse(msg)}
      />
    </div>
  );
}

export default RoadmapPage;
