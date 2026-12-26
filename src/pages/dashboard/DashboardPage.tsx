import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  PROFILE_UPDATED_EVENT,
  loadUserProfile,
} from '../../layouts/userProfile';
import {
  fetchLiveUserBundle,
  SUPABASE_DATA_UPDATED_EVENT,
  toggleTodayStudyActivityInSupabase,
  updateCourseExamPlan,
  updateCourseGoalScore,
} from '../../services/supabaseData';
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
} from './dashboardData';
import type {
  CourseComputedMetrics,
  DashboardCourse,
  DashboardCoursePlan,
  DashboardModalState,
  DashboardState,
} from './types';
import './dashboard.css';

function createEmptyDashboardState(): DashboardState {
  const profile = loadUserProfile();
  return {
    studentName: profile.displayName || 'Học viên',
    selectedCourseId: '',
    courses: [],
    plans: {},
    activityDates: [],
  };
}

export function DashboardPage() {
  const navigate = useNavigate();
  const [today, setToday] = useState<string>(() => dateKey());
  const [state, setState] = useState<DashboardState>(() => createEmptyDashboardState());
  const [nextTopicIdByCourse, setNextTopicIdByCourse] = useState<Record<string, string>>({});
  const [selectedExamCourseId, setSelectedExamCourseId] = useState<string>('');
  const [modal, setModal] = useState<DashboardModalState>(null);

  useEffect(() => {
    let active = true;

    const loadFromSupabase = async () => {
      const bundle = await fetchLiveUserBundle();
      if (!active) return;

      if (!bundle) {
        setState(createEmptyDashboardState());
        return;
      }

      const nextTopicMap: Record<string, string> = {};
      const courses: DashboardCourse[] = bundle.courses.map((c) => {
        const courseTopics = bundle.topics.filter((t) => t.course_id === c.id);
        const completedCount = courseTopics.filter((t) => t.status === 'completed').length;
        const reviewCount = courseTopics.filter((t) => t.status === 'needs_review').length;
        const skippedCount = courseTopics.filter((t) => t.status === 'skipped').length;
        const overdueCount = courseTopics.filter((t) => t.overdue && t.status !== 'completed').length;
        const pendingTopics = courseTopics.filter(
          (t) => t.status !== 'completed' && t.status !== 'skipped'
        );
        const remainingMinutes = pendingTopics.reduce(
          (sum, t) => sum + (t.estimated_minutes || 35),
          0
        );
        const nextTopic = pendingTopics[0] ?? null;
        if (nextTopic) {
          nextTopicMap[c.id] = nextTopic.id;
        }

        return {
          id: c.id,
          name: c.title,
          totalTopics: courseTopics.length,
          completedCount,
          reviewCount,
          skippedCount,
          nextTopicTitle: nextTopic?.title ?? null,
          nextTopicMinutes: nextTopic?.estimated_minutes ?? 0,
          overdueCount,
          remainingMinutes,
          source: 'synced',
        };
      });

      setNextTopicIdByCourse(nextTopicMap);

      const plans: Record<string, DashboardCoursePlan> = {};
      for (const c of bundle.courses) {
        const examIso = c.exam_datetime
          ? c.exam_datetime.slice(0, 10)
          : addDays(dateKey(), 14);
        plans[c.id] = {
          examDate: examIso,
          goalScore: Number(c.goal_score) || 8.0,
          dailyMinutes: c.daily_study_minutes || 45,
        };
      }

      const activityDates = bundle.activityLogs.map((l) => l.study_date);

      setState((prev) => ({
        studentName: bundle.user.display_name || loadUserProfile().displayName || 'Học viên',
        selectedCourseId:
          courses.some((c) => c.id === prev.selectedCourseId)
            ? prev.selectedCourseId
            : (courses[0]?.id ?? ''),
        courses,
        plans,
        activityDates,
      }));
    };

    void loadFromSupabase();

    const syncName = () => {
      const profile = loadUserProfile();
      setState((prev) =>
        prev.studentName === profile.displayName
          ? prev
          : { ...prev, studentName: profile.displayName },
      );
    };

    window.addEventListener(PROFILE_UPDATED_EVENT, syncName);
    window.addEventListener(SUPABASE_DATA_UPDATED_EVENT, loadFromSupabase);
    return () => {
      active = false;
      window.removeEventListener(PROFILE_UPDATED_EVENT, syncName);
      window.removeEventListener(SUPABASE_DATA_UPDATED_EVENT, loadFromSupabase);
    };
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setToday(dateKey());
    }, 30_000);
    return () => window.clearInterval(timer);
  }, []);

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
    void updateCourseGoalScore(activeCourse.id, nextGoal);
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
    void updateCourseExamPlan(courseId, examDate, dailyMinutes);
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
    void toggleTodayStudyActivityInSupabase(activeCourse?.id);
  };

  const handleContinueLearning = () => {
    const targetCourse = nextCourse ?? activeCourse;
    if (targetCourse && nextTopicIdByCourse[targetCourse.id]) {
      navigate(
        `/learn/${encodeURIComponent(targetCourse.id)}/${encodeURIComponent(nextTopicIdByCourse[targetCourse.id])}`
      );
      return;
    }
    handleOpenRoadmap(targetCourse?.id);
  };

  const handleOpenRoadmap = (courseId?: string) => {
    const targetId = courseId ?? activeCourse?.id;
    if (targetId) {
      setState((prev) => ({ ...prev, selectedCourseId: targetId }));
      navigate(`/roadmap?courseId=${encodeURIComponent(targetId)}`);
      return;
    }
    navigate('/roadmap');
  };

  const handleBrowseCourses = () => {
    navigate('/courses');
  };

  const handleRestoreDemo = () => {
    navigate('/courses');
  };

  return (
    <>
      <div className="miu-dashboard">
        <DailyBanner
          studentName={state.studentName}
          activeCourse={activeCourse}
          nextCourse={nextCourse}
          onContinue={handleContinueLearning}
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
