import { useState } from 'react';
import { Plus, Sparkles } from 'lucide-react';
import type { CourseData } from '../../types/study';
import { INITIAL_COURSES, type CourseItem } from './components/coursesData';
import { CourseCard } from './components/CourseCard';
import { AddCourseModal } from './components/AddCourseModal';
import { MasteryAssessmentModal } from './components/MasteryAssessmentModal';

export function CoursesPage() {
  const [courses, setCourses] = useState<CourseItem[]>(INITIAL_COURSES);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState<CourseData | null>(null);

  const handleCourseCreated = (newItem: CourseItem) => {
    setCourses((prev) => {
      const exists = prev.some((c) => c.course.id === newItem.course.id);
      if (exists) {
        return prev.map((c) =>
          c.course.id === newItem.course.id ? newItem : c
        );
      }
      return [...prev, newItem];
    });
  };

  return (
    <section className="py-2">
      {/* Page Heading */}
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Các môn học của bạn
          </h1>
          <p className="mt-2 text-sm text-[#94A3B8] sm:text-base">
            Chọn môn để xem lộ trình ôn thi hoặc thêm môn mới bằng AI
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsAddModalOpen(true)}
          className="inline-flex items-center gap-2 rounded-xl bg-[#9B6BFF] px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#8B5CF6]"
        >
          <Sparkles className="h-4 w-4" />
          <span>Import đề cương bằng AI</span>
        </button>
      </div>

      {/* Compact Bento Course Cards Grid (~69% card size) */}
      <div className="grid max-w-4xl grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {courses.map((item) => (
          <CourseCard
            key={item.course.id}
            item={item}
            onSelectCourse={(clicked) => setSelectedCourse(clicked.course)}
          />
        ))}

        {/* Add New Course Dashed Bento Card (~69% scale) */}
        <button
          type="button"
          onClick={() => setIsAddModalOpen(true)}
          className="group relative flex min-h-[268px] flex-col items-center justify-center rounded-3xl border-2 border-dashed border-[#4A78FF]/70 bg-[#131826]/70 p-5 text-center transition-all duration-200 hover:-translate-y-1 hover:border-[#60A5FA] hover:bg-[#171E31]"
        >
          {/* Top-right AI-generated badge */}
          <span className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-full bg-[#6D4AFF] px-2.5 py-0.5 text-[11px] font-bold text-white">
            <Sparkles className="h-3 w-3" />
            <span>AI-generated</span>
          </span>

          {/* Glowing Center Plus Circle */}
          <div className="relative flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#60A5FA]/80 bg-[#3B82F6]/30 shadow-[0_0_32px_rgba(74,120,255,0.45)] transition-transform duration-200 group-hover:scale-105">
            <Plus className="h-8 w-8 stroke-[2.5] text-white" />
            <Sparkles className="absolute -top-1.5 -left-3 h-3.5 w-3.5 text-[#60A5FA]" />
            <Sparkles className="absolute -right-3 bottom-0.5 h-3.5 w-3.5 text-[#9B6BFF]" />
          </div>

          <h2 className="mt-4 text-base font-extrabold tracking-tight text-white">
            Thêm môn học mới
          </h2>
          <p className="mt-1 max-w-[190px] text-xs leading-relaxed text-[#94A3B8]">
            Tải đề cương PDF hoặc tạo lộ trình bằng AI
          </p>
        </button>
      </div>

      {/* 2-Step Dark Bento Add Course Modal */}
      <AddCourseModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onCourseCreated={handleCourseCreated}
      />

      {/* Chapter Mastery Assessment Modal (for existing course cards) */}
      <MasteryAssessmentModal
        course={selectedCourse}
        onClose={() => setSelectedCourse(null)}
      />
    </section>
  );
}

export default CoursesPage;
