import { BookOpen, CircleCheck, CircleDashed, RotateCcw } from 'lucide-react';
import type { DashboardCourse } from '../types';

interface MasteryCardProps {
  activeCourse: DashboardCourse | null;
}

export function MasteryCard({ activeCourse }: MasteryCardProps) {
  const doneCount = activeCourse?.completedCount ?? 0;
  const reviewCount = activeCourse?.reviewCount ?? 0;
  const skippedCount = activeCourse?.skippedCount ?? 0;
  const todoCount = activeCourse
    ? Math.max(0, activeCourse.totalTopics - doneCount - reviewCount - skippedCount)
    : 0;

  const tiles = [
    { tone: 'done', label: 'Đã học', value: doneCount, Icon: CircleCheck },
    { tone: 'todo', label: 'Chưa học', value: todoCount, Icon: BookOpen },
    { tone: 'review', label: 'Cần ôn', value: reviewCount, Icon: RotateCcw },
    { tone: 'skipped', label: 'Bỏ qua', value: skippedCount, Icon: CircleDashed },
  ] as const;

  return (
    <section className="miu-mastery">
      <h2>Kiến thức của bạn</h2>
      <p>
        {activeCourse
          ? `${activeCourse.name} · ${activeCourse.totalTopics} chủ đề`
          : 'Chưa có môn học'}
      </p>

      <div className="miu-mastery-grid">
        {tiles.map(({ tone, label, value, Icon }) => (
          <div key={tone} className="miu-mastery-tile" data-tone={tone}>
            <Icon size={21} aria-hidden="true" />
            <b>{value}</b>
            <span>{label}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
