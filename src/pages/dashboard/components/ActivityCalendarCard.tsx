import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { WEEKDAYS, addDays, dateKey, formatDay, weekOf } from '../dashboardData';
import type { DashboardCourse, DashboardCoursePlan } from '../types';

interface ActivityCalendarCardProps {
  activityDays: Set<string>;
  today: string;
  courses: DashboardCourse[];
  plans: Record<string, DashboardCoursePlan>;
}

export function ActivityCalendarCard({
  activityDays,
  today,
  courses,
  plans,
}: ActivityCalendarCardProps) {
  const [selected, setSelected] = useState(today);
  const monthPrefix = selected.slice(0, 7);
  const firstDayOfMonth = `${monthPrefix}-01`;
  const firstWeek = weekOf(firstDayOfMonth);
  const offset = firstWeek.indexOf(firstDayOfMonth);

  const moveMonth = (delta: number) => {
    const [year, month] = monthPrefix.split('-').map(Number);
    const shifted = new Date(year, month - 1 + delta, 1, 12, 0, 0);
    const shiftedKey = dateKey(shifted);
    setSelected(shiftedKey.slice(0, 7) === today.slice(0, 7) ? today : shiftedKey);
  };

  const examsOnDay = (day: string) =>
    courses.filter((c) => plans[c.id]?.examDate === day);

  const selectedExams = examsOnDay(selected);
  const status = selectedExams.length
    ? `Thi ${selectedExams.map((c) => c.name).join(', ')}`
    : activityDays.has(selected)
      ? 'Đã học'
      : selected > today
        ? 'Chưa đến ngày'
        : 'Chưa học';

  const statusLine = `${selected === today ? 'Hôm nay' : formatDay(selected)} · ${status}`;

  return (
    <section className="miu-activity">
      <h2>Hoạt động học tập</h2>

      <div className="miu-dash-row miu-activity-nav">
        <button
          type="button"
          className="miu-activity-month-btn"
          onClick={() => setSelected(today)}
          title="Về hôm nay"
        >
          Tháng {Number(monthPrefix.slice(5))}, {monthPrefix.slice(0, 4)}
        </button>

        <div className="miu-activity-arrows">
          <button
            type="button"
            aria-label="Tháng trước"
            className="miu-dash-icon"
            onClick={() => moveMonth(-1)}
          >
            <ChevronLeft size={17} />
          </button>
          <button
            type="button"
            aria-label="Tháng sau"
            className="miu-dash-icon"
            onClick={() => moveMonth(1)}
          >
            <ChevronRight size={17} />
          </button>
        </div>
      </div>

      <div className="miu-month-days">
        {WEEKDAYS.map((w) => (
          <span key={w}>{w}</span>
        ))}
        {Array.from({ length: 42 }, (_, index) => {
          const day = addDays(firstDayOfMonth, index - offset);
          if (!day.startsWith(monthPrefix)) return null;
          const isExam = examsOnDay(day).length > 0;

          return (
            <button
              key={day}
              type="button"
              aria-pressed={day === selected}
              aria-label={formatDay(day, true)}
              aria-current={day === today ? 'date' : undefined}
              data-active={activityDays.has(day)}
              data-exam={isExam}
              style={{ gridColumn: (index % 7) + 1 }}
              onClick={() => setSelected(day)}
            >
              {Number(day.slice(-2))}
            </button>
          );
        })}
      </div>

      <p className="miu-activity-status" aria-live="polite" title={statusLine}>
        {statusLine}
      </p>
    </section>
  );
}
