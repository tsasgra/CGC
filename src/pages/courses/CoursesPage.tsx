import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Sparkles } from 'lucide-react';
import type { CourseData } from '../../types/study';
import {
  deleteCourseFromSupabase,
  fetchLiveUserBundle,
  SUPABASE_DATA_UPDATED_EVENT,
} from '../../services/supabaseData';
import type { CourseItem } from './components/coursesData';
import { CourseCard } from './components/CourseCard';
import { AddCourseModal } from './components/AddCourseModal';

export function CoursesPage() {
  const navigate = useNavigate();
  const [courses, setCourses] = useState<CourseItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  const loadFromSupabase = async () => {
    const bundle = await fetchLiveUserBundle();
    if (!bundle) {
      setCourses([]);
      setLoading(false);
      return;
    }

    const mapped: CourseItem[] = bundle.courses.map((dbCourse) => {
      const courseTopics = bundle.topics.filter(
        (t) => t.course_id === dbCourse.id
      );

      // Group topics by chapter
      const chapterMap = new Map<
        string,
        { id: string; title: string; order: number; lessons: CourseData['chapters'][number]['lessons'] }
      >();

      for (const t of courseTopics) {
        const existing = chapterMap.get(t.chapter_id) ?? {
          id: t.chapter_id,
          title: t.chapter_title,
          order: t.chapter_order,
          lessons: [],
        };
        existing.lessons.push({
          id: t.syllabus_topic_key || t.id,
          chapterId: t.chapter_id,
          chapterTitle: t.chapter_title,
          title: t.title,
          baseMinutes: t.estimated_minutes,
          keyPoints: [],
          quizzes: [],
        });
        chapterMap.set(t.chapter_id, existing);
      }

      const chapters = Array.from(chapterMap.values())
        .sort((a, b) => a.order - b.order)
        .map(({ id, title, lessons }) => ({ id, title, lessons }));

      const total = courseTopics.length;
      const done = courseTopics.filter((t) => t.status === 'completed').length;
      const progress = total > 0 ? Math.round((done / total) * 100) : 0;
      const isAlgebra = dbCourse.title.toLowerCase().includes('đại số');

      return {
        course: {
          id: dbCourse.id,
          title: dbCourse.title,
          aiGenerated: false,
          chapters,
        },
        theme: isAlgebra ? 'purple' : 'mint',
        artwork: isAlgebra ? 'linear-algebra' : 'calculus',
        badgeText: 'Supabase · HUST',
        progress,
      };
    });

    setCourses(mapped);
    setLoading(false);
  };

  useEffect(() => {
    void loadFromSupabase();
    const sync = () => void loadFromSupabase();
    window.addEventListener(SUPABASE_DATA_UPDATED_EVENT, sync);
    return () => window.removeEventListener(SUPABASE_DATA_UPDATED_EVENT, sync);
  }, []);

  const handleCourseCreated = () => {
    void loadFromSupabase();
  };

  const handleDeleteCourse = async (courseId: string) => {
    const target = courses.find((c) => c.course.id === courseId);
    if (!target) return;
    if (!window.confirm(`Bạn có chắc muốn xóa môn "${target.course.title}" khỏi Supabase không?`)) {
      return;
    }
    setCourses((prev) => prev.filter((c) => c.course.id !== courseId));
    await deleteCourseFromSupabase(courseId);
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
            Dữ liệu đồng bộ trực tiếp từ Supabase theo tài khoản của bạn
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

      {loading ? (
        <div className="py-12 text-sm text-[#94A3B8]">
          Đang tải danh sách môn học từ Supabase...
        </div>
      ) : (
        <div className="grid max-w-4xl grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {courses.map((item) => (
            <CourseCard
              key={item.course.id}
              item={item}
              onSelectCourse={(clicked) =>
                navigate(`/roadmap?courseId=${encodeURIComponent(clicked.course.id)}`)
              }
              onDeleteCourse={(id) => void handleDeleteCourse(id)}
            />
          ))}

          {/* Add New Course Dashed Bento Card */}
          <button
            type="button"
            onClick={() => setIsAddModalOpen(true)}
            className="group relative flex min-h-[268px] flex-col items-center justify-center rounded-3xl border-2 border-dashed border-[#4A78FF]/70 bg-[#131826]/70 p-5 text-center transition-all duration-200 hover:-translate-y-1 hover:border-[#60A5FA] hover:bg-[#171E31]"
          >
            <span className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-full bg-[#6D4AFF] px-2.5 py-0.5 text-[11px] font-bold text-white">
              <Sparkles className="h-3 w-3" />
              <span>AI-generated</span>
            </span>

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
      )}

      <AddCourseModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onCourseCreated={handleCourseCreated}
      />
    </section>
  );
}

export default CoursesPage;
