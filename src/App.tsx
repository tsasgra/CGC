import { useState } from 'react';
import { LINEAR_ALGEBRA_COURSE } from './data/linearAlgebra';
import type { CourseData, DayPlan, MasteryLevel, ScheduledTask } from './types/study';
import { generateSchedule, rescheduleMissedTask } from './utils/scheduleEngine';
import { saveStudyPlan } from './services/supabase';
import { Sidebar, type ActiveTab } from './components/Sidebar';
import { QuizModal } from './components/QuizModal';
import { AiImportModal } from './components/AiImportModal';
import { Onboarding } from './pages/Onboarding';
import { TodayView } from './pages/TodayView';
import { TimetableView } from './pages/TimetableView';

function buildDefaultMastery(course: CourseData): Record<string, MasteryLevel> {
  return Object.fromEntries(course.chapters.map((ch) => [ch.id, 'vague' as MasteryLevel]));
}

export function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('onboarding');
  const [course, setCourse] = useState<CourseData>(LINEAR_ALGEBRA_COURSE);
  const [chapterMastery, setChapterMastery] = useState<Record<string, MasteryLevel>>(() =>
    buildDefaultMastery(LINEAR_ALGEBRA_COURSE)
  );
  const [totalDays, setTotalDays] = useState<number>(6);
  const [days, setDays] = useState<DayPlan[]>(() =>
    generateSchedule(LINEAR_ALGEBRA_COURSE, buildDefaultMastery(LINEAR_ALGEBRA_COURSE), 6)
  );
  const [quizTask, setQuizTask] = useState<ScheduledTask | null>(null);
  const [isAiModalOpen, setIsAiModalOpen] = useState(false);

  const handleGeneratePlan = () => {
    const nextDays = generateSchedule(course, chapterMastery, totalDays);
    setDays(nextDays);
    setActiveTab('today');
    void saveStudyPlan({
      course_title: course.title,
      total_days: totalDays,
      chapter_mastery: chapterMastery,
      course_data: course,
      schedule_days: nextDays,
    });
  };

  const handleMarkMissed = (dayIndex: number, taskId: string) => {
    setDays((prev) => rescheduleMissedTask(prev, dayIndex, taskId));
  };

  const handleToggleComplete = (dayIndex: number, taskId: string) => {
    setDays((prev) =>
      prev.map((day) =>
        day.dayIndex !== dayIndex
          ? day
          : {
              ...day,
              tasks: day.tasks.map((t) =>
                t.id === taskId ? { ...t, completed: !t.completed } : t
              ),
            }
      )
    );
  };

  const handleFinishQuiz = (taskId: string, passed: boolean) => {
    setDays((prev) =>
      prev.map((day) => ({
        ...day,
        tasks: day.tasks.map((t) =>
          t.id === taskId ? { ...t, completed: passed, needsReview: !passed } : t
        ),
      }))
    );
  };

  const handleApplyAiCourse = (nextCourse: CourseData) => {
    const nextMastery = buildDefaultMastery(nextCourse);
    setCourse(nextCourse);
    setChapterMastery(nextMastery);
    setDays(generateSchedule(nextCourse, nextMastery, totalDays));
    setActiveTab('onboarding');
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 md:flex-row">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        courseTitle={course.title}
        isAiGenerated={course.aiGenerated}
        onOpenAiImport={() => setIsAiModalOpen(true)}
      />

      <main className="flex-1 p-4 md:p-8">
        {activeTab === 'onboarding' && (
          <Onboarding
            course={course}
            chapterMastery={chapterMastery}
            totalDays={totalDays}
            onChangeMastery={(chapterId, level) =>
              setChapterMastery((prev) => ({ ...prev, [chapterId]: level }))
            }
            onChangeTotalDays={setTotalDays}
            onGeneratePlan={handleGeneratePlan}
          />
        )}

        {activeTab === 'today' && (
          <TodayView
            todayPlan={days[0]}
            onStartQuiz={setQuizTask}
            onMarkMissed={handleMarkMissed}
            onToggleComplete={handleToggleComplete}
          />
        )}

        {activeTab === 'timetable' && <TimetableView days={days} />}
      </main>

      <QuizModal
        task={quizTask}
        onClose={() => setQuizTask(null)}
        onFinishQuiz={handleFinishQuiz}
      />

      <AiImportModal
        isOpen={isAiModalOpen}
        onClose={() => setIsAiModalOpen(false)}
        onApplyCourse={handleApplyAiCourse}
      />
    </div>
  );
}

export default App;
