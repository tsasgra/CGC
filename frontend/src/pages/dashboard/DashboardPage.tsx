import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, Loader2 } from 'lucide-react';
import {
  PROFILE_UPDATED_EVENT,
  loadUserProfile,
} from '../../layouts/userProfile';
import {
  courseApi,
  dashboardApi,
  userApi,
  type DashboardResponse,
} from '../../services/api';
import { ActivityCalendarCard } from './components/ActivityCalendarCard';
import { CourseProgressCard } from './components/CourseProgressCard';
import { DailyBanner } from './components/DailyBanner';
import { DashboardModals } from './components/DashboardModals';
import { ExamCountdownCard } from './components/ExamCountdownCard';
import { GoalCard } from './components/GoalCard';
import { MasteryCard } from './components/MasteryCard';
import { StreakCard } from './components/StreakCard';
import {
  addDays,
  calcStreak,
  computeCourseMetrics,
  dateKey,
  loadDashboardState,
  saveDashboardState,
} from './dashboardData';
import type {
  CourseComputedMetrics,
  DashboardCourse,
  DashboardCoursePlan,
  DashboardModalState,
  DashboardState,
} from './types';
import './dashboard.css';

function mapBackendDashboardToState(
  dash: DashboardResponse,
  attemptDates: string[],
  prevState: DashboardState,
  studentName: string,
  today: string,
): DashboardState {
  const overdueByCourseMap = new Map(
    (dash.overdueBanner?.byCourse || []).map((o) => [o.courseId, o.overdueCount]),
  );

  const courses: DashboardCourse[] = dash.courses.map((c) => {
    const total = Math.max(1, c.progress?.total ?? 0);
    const completed = c.progress?.completed ?? 0;
    const skipped = c.progress?.skipped ?? 0;
    const nextToday = dash.todayTasks.find((t) => t.courseId === c.id);

    return {
      id: c.id,
      name: c.title,
      totalTopics: total,
      completedCount: completed,
      reviewCount: 0,
      skippedCount: skipped,
      nextTopicTitle: nextToday?.title,
      nextTopicMinutes: nextToday?.estimatedMinutes,
      overdueCount: overdueByCourseMap.get(c.id) ?? 0,
      remainingMinutes:
        c.progress?.remainingEstimatedMinutes ??
        Math.max(0, total - completed - skipped) * 35,
      source: 'synced',
    };
  });

  const plans: Record<string, DashboardCoursePlan> = {};
  for (const c of dash.courses) {
    const prevPlan = prevState.plans[c.id];
    const isoExam = c.examDateTime
      ? c.examDateTime.slice(0, 10)
      : addDays(today, Math.max(1, c.daysUntilExam || 14));
    plans[c.id] = {
      examDate: isoExam,
      goalScore: prevPlan?.goalScore ?? 8.0,
      dailyMinutes: c.dailyStudyMinutes ?? prevPlan?.dailyMinutes ?? 45,
    };
  }

  const activityDatesSet = new Set<string>();
  for (const d of dash.weekStrip || []) {
    if (d.status === 'completed' && d.date) {
      activityDatesSet.add(d.date.slice(0, 10));
    }
  }
  for (const iso of attemptDates) {
    activityDatesSet.add(iso);
  }
  // Keep any manually toggled today mark if backend has none yet
  if (prevState.activityDates.includes(today)) {
    activityDatesSet.add(today);
  }

  const selectedCourseId =
    courses.some((c) => c.id === prevState.selectedCourseId)
      ? prevState.selectedCourseId
      : (courses[0]?.id ?? '');

  return {
    studentName,
    selectedCourseId,
    courses,
    plans,
    activityDates: [...activityDatesSet].sort(),
  };
}

export function DashboardPage() {
  const navigate = useNavigate();
  const [today, setToday] = useState<string>(() => dateKey());
  const [loading, setLoading] = useState(true);
  const [creatingDemo, setCreatingDemo] = useState(false);
  const [overdueBanner, setOverdueBanner] = useState<DashboardResponse['overdueBanner'] | null>(
    null,
  );
  const [state, setState] = useState<DashboardState>(() => {
    const initial = loadDashboardState(dateKey());
    const profile = loadUserProfile();
    return {
      ...initial,
      studentName: profile.displayName,
      courses: [],
    };
  });
  const [selectedExamCourseId, setSelectedExamCourseId] = useState<string>('');
  const [modal, setModal] = useState<DashboardModalState>(null);

  const fetchDashboard = useCallback(async () => {
    try {
      const [dash, attemptsRes] = await Promise.all([
        dashboardApi.get(today),
        userApi.getAttempts({ limit: 50 }).catch(() => ({ items: [] })),
      ]);

      setOverdueBanner(dash.overdueBanner);
      const attemptDates = (attemptsRes.items || [])
        .map((a) => (a.submittedAt ? a.submittedAt.slice(0, 10) : null))
        .filter((d): d is string => Boolean(d));

      const profile = loadUserProfile();
      setState((prev) =>
        mapBackendDashboardToState(dash, attemptDates, prev, profile.displayName, today),
      );
    } catch {
      // Keep current state if backend temporarily unreachable
    } finally {
      setLoading(false);
    }
  }, [today]);

  useEffect(() => {
    void fetchDashboard();
  }, [fetchDashboard]);

  useEffect(() => {
    const syncName = () => {
      const profile = loadUserProfile();
      setState((prev) =>
        prev.studentName === profile.displayName
          ? prev
          : { ...prev, studentName: profile.displayName },
      );
    };
    window.addEventListener(PROFILE_UPDATED_EVENT, syncName);
    window.addEventListener('storage', syncName);
    return () => {
      window.removeEventListener(PROFILE_UPDATED_EVENT, syncName);
      window.removeEventListener('storage', syncName);
    };
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setToday(dateKey());
    }, 30_000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!loading) {
      saveDashboardState(state);
    }
  }, [state, loading]);

  const activitySet = useMemo(() => new Set(state.activityDates), [state.activityDates]);
  const streakCount = useMemo(() => calcStreak(activitySet, today), [activitySet, today]);

  const activeCourse = useMemo(
    () =>
      state.courses.find((c) => c.id === state.selectedCourseId) ??
      state.courses[0] ??
      null,
    [state.courses, state.selectedCourseId],
  );

  const metricsByCourse = useMemo(() => {
    const map: Record<string, CourseComputedMetrics> = {};
    for (const course of state.courses) {
      const plan = state.plans[course.id];
      if (plan) {
        map[course.id] = computeCourseMetrics(course, plan, today);
      }
    }
    return map;
  }, [state.courses, state.plans, today]);

  const nextCourse = useMemo(() => {
    if (
      activeCourse &&
      activeCourse.nextTopicTitle &&
      (metricsByCourse[activeCourse.id]?.remainingTopics ?? 0) > 0
    ) {
      return activeCourse;
    }
    return (
      state.courses.find(
        (c) => Boolean(c.nextTopicTitle) && (metricsByCourse[c.id]?.remainingTopics ?? 0) > 0,
      ) ?? null
    );
  }, [activeCourse, metricsByCourse, state.courses]);

  const activeGoal = activeCourse ? (state.plans[activeCourse.id]?.goalScore ?? 8.0) : 8.0;

  const handleSelectCourse = (courseId: string) => {
    setState((prev) => ({ ...prev, selectedCourseId: courseId }));
  };

  const handleChangeGoal = (nextGoal: number) => {
    if (!activeCourse) return;
    setState((prev) => {
      const currentPlan = prev.plans[activeCourse.id];
      if (!currentPlan) return prev;
      return {
        ...prev,
        plans: {
          ...prev.plans,
          [activeCourse.id]: {
            ...currentPlan,
            goalScore: nextGoal,
          },
        },
      };
    });
  };

  const handleSaveExamPlan = async (
    courseId: string,
    examDate: string,
    dailyMinutes: number,
  ) => {
    setState((prev) => {
      const currentPlan = prev.plans[courseId];
      if (!currentPlan) return prev;
      return {
        ...prev,
        plans: {
          ...prev.plans,
          [courseId]: {
            ...currentPlan,
            examDate,
            dailyMinutes,
          },
        },
      };
    });

    try {
      await courseApi.update(courseId, {
        examDateTime: `${examDate}T08:00:00.000Z`,
        dailyStudyMinutes: dailyMinutes,
      });
      await fetchDashboard();
    } catch {
      // Revert/resync on failure
      void fetchDashboard();
    }
  };

  const handleToggleStudiedToday = () => {
    setState((prev) => {
      const nextSet = new Set(prev.activityDates);
      if (nextSet.has(today)) {
        nextSet.delete(today);
      } else {
        nextSet.add(today);
      }
      return {
        ...prev,
        activityDates: [...nextSet],
      };
    });
  };

  const handleOpenRoadmap = (courseId?: string) => {
    const targetId = courseId ?? activeCourse?.id;
    if (targetId) {
      setState((prev) => ({ ...prev, selectedCourseId: targetId }));
    }
    navigate('/roadmap', { state: targetId ? { courseId: targetId } : undefined });
  };

  const handleBrowseCourses = () => {
    navigate('/courses');
  };

  const handleRestoreDemo = async () => {
    if (creatingDemo) return;
    setCreatingDemo(true);
    try {
      await courseApi.createDemo();
      await fetchDashboard();
      setSelectedExamCourseId('');
    } finally {
      setCreatingDemo(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 text-[#94A3B8]">
        <Loader2 className="h-7 w-7 animate-spin text-[#3B82F6]" />
        <p className="text-sm font-medium">Đang tải bảng điều khiển học tập...</p>
      </div>
    );
  }

  return (
    <>
      {overdueBanner?.hasOverdue && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#F45D32]/40 bg-[#F45D32]/10 px-4 py-3 text-sm text-[#FFD1B8]">
          <div className="flex items-center gap-2.5">
            <AlertTriangle className="h-5 w-5 shrink-0 text-[#F45D32]" />
            <span>
              Bạn đang có <strong className="text-white">{overdueBanner.totalOverdueCount} chủ đề quá hạn</strong>.
              Hãy dời lịch học bù để không bị trễ tiến độ kỳ thi.
            </span>
          </div>
          <button
            type="button"
            onClick={() =>
              handleOpenRoadmap(overdueBanner.byCourse[0]?.courseId ?? activeCourse?.id)
            }
            className="rounded-xl bg-[#F45D32] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-[#E04D24]"
          >
            Xử lý bài quá hạn
          </button>
        </div>
      )}

      <div className="miu-dashboard">
        <DailyBanner
          studentName={state.studentName}
          activeCourse={activeCourse}
          nextCourse={nextCourse}
          onContinue={() => handleOpenRoadmap(nextCourse?.id ?? activeCourse?.id)}
          onBrowseCourses={handleBrowseCourses}
        />

        <GoalCard
          courses={state.courses}
          activeCourse={activeCourse}
          goalScore={activeGoal}
          onSelectCourse={handleSelectCourse}
          onChangeGoal={handleChangeGoal}
          onOpenRoadmap={() => handleOpenRoadmap(activeCourse?.id)}
          onBrowseCourses={handleBrowseCourses}
        />

        <StreakCard
          activityDays={activitySet}
          today={today}
          onOpenStreakModal={() => setModal({ type: 'streak' })}
        />

        <ActivityCalendarCard
          activityDays={activitySet}
          today={today}
          courses={state.courses}
          plans={state.plans}
        />

        <MasteryCard activeCourse={activeCourse} />

        <ExamCountdownCard
          courses={state.courses}
          plans={state.plans}
          metricsByCourse={metricsByCourse}
          selectedExamCourseId={selectedExamCourseId}
          onSelectExamCourse={setSelectedExamCourseId}
          onEditExam={(courseId) => setModal({ type: 'edit-exam', courseId })}
          onOpenRoadmap={handleOpenRoadmap}
          onBrowseCourses={handleBrowseCourses}
        />

        <CourseProgressCard
          courses={state.courses}
          selectedCourseId={activeCourse?.id ?? ''}
          metricsByCourse={metricsByCourse}
          onOpenCourse={(courseId) => handleOpenRoadmap(courseId)}
          onAddCourse={handleBrowseCourses}
          onRestoreDemo={() => void handleRestoreDemo()}
        />
      </div>

      <DashboardModals
        modal={modal}
        today={today}
        streakCount={streakCount}
        studiedToday={activitySet.has(today)}
        courses={state.courses}
        plans={state.plans}
        onClose={() => setModal(null)}
        onSaveExamPlan={(courseId, examDate, dailyMinutes) => {
          void handleSaveExamPlan(courseId, examDate, dailyMinutes);
        }}
        onToggleStudiedToday={handleToggleStudiedToday}
      />
    </>
  );
}

export default DashboardPage;
