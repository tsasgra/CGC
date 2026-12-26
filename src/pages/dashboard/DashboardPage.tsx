import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  PROFILE_UPDATED_EVENT,
  loadUserProfile,
} from '../../layouts/userProfile';
import { loadLatestStudyPlan } from '../../services/supabase';
import { ActivityCalendarCard } from './components/ActivityCalendarCard';
import { CourseProgressCard } from './components/CourseProgressCard';
import { DailyBanner } from './components/DailyBanner';
import { DashboardModals } from './components/DashboardModals';
import { ExamCountdownCard } from './components/ExamCountdownCard';
import { GoalCard } from './components/GoalCard';
import { MasteryCard } from './components/MasteryCard';
import { StreakCard } from './components/StreakCard';
import {
  calcStreak,
  computeCourseMetrics,
  createDemoDashboardState,
  dateKey,
  loadDashboardState,
  mergeSyncedStudyPlan,
  saveDashboardState,
} from './dashboardData';
import type { CourseComputedMetrics, DashboardModalState, DashboardState } from './types';
import './dashboard.css';

export function DashboardPage() {
  const navigate = useNavigate();
  const [today, setToday] = useState<string>(() => dateKey());
  const [state, setState] = useState<DashboardState>(() => {
    const initial = loadDashboardState(dateKey());
    const profile = loadUserProfile();
    return { ...initial, studentName: profile.displayName };
  });
  const [selectedExamCourseId, setSelectedExamCourseId] = useState<string>('');
  const [modal, setModal] = useState<DashboardModalState>(null);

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
    let cancelled = false;
    void loadLatestStudyPlan().then(({ data }) => {
      if (cancelled || !data) return;
      setState((prev) => mergeSyncedStudyPlan(prev, data, dateKey()));
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    saveDashboardState(state);
  }, [state]);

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

  const handleSaveExamPlan = (courseId: string, examDate: string, dailyMinutes: number) => {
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

  const handleRestoreDemo = () => {
    const demo = createDemoDashboardState(today);
    setState(demo);
    setSelectedExamCourseId('');
  };

  return (
    <>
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
          onRestoreDemo={handleRestoreDemo}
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
        onSaveExamPlan={handleSaveExamPlan}
        onToggleStudiedToday={handleToggleStudiedToday}
      />
    </>
  );
}

export default DashboardPage;
