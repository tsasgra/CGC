import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen, Loader2, Plus, Sparkles } from 'lucide-react';
import {
  courseApi,
  libraryApi,
  type LibraryCourseItem,
  type UserCourseSummary,
} from '../../services/api';
import type { CourseCardTheme } from './components/coursesData';
import { CourseCard, type BackendCourseCardItem } from './components/CourseCard';
import { AddCourseModal } from './components/AddCourseModal';
import { MasteryAssessmentModal } from './components/MasteryAssessmentModal';

function mapUserCourseToCard(c: UserCourseSummary, index: number): BackendCourseCardItem {
  const lower = (c.title || '').toLowerCase();
  let theme: CourseCardTheme = 'blue';
  let artwork: 'calculus' | 'linear-algebra' | 'ai' = 'ai';

  if (lower.includes('giải tích 1') || c.symbol === '∫') {
    theme = 'mint';
    artwork = 'calculus';
  } else if (lower.includes('đại số') || c.symbol === 'Σ' || c.symbol === '∑') {
    theme = 'purple';
    artwork = 'linear-algebra';
  } else if (lower.includes('giải tích 2') || c.symbol === '∂') {
    theme = 'yellow';
    artwork = 'calculus';
  } else {
    const palette: CourseCardTheme[] = ['blue', 'mint', 'purple', 'yellow'];
    theme = palette[index % palette.length];
    artwork = 'ai';
  }

  const aiGenerated = c.mode === 'private_only' || c.mode === 'shared_plus_private';

  return {
    id: c.id,
    title: c.title,
    symbol: c.symbol || '✦',
    accentColor: c.accentColor || '#3B82F6',
    mode: c.mode,
    examDateTime: c.examDateTime,
    daysUntilExam: c.daysUntilExam,
    dailyStudyMinutes: c.dailyStudyMinutes,
    progressPercent: c.progressPercent ?? 0,
    topicCount: c.totalTopics,
    theme,
    artwork,
    badgeText: aiGenerated ? 'AI-generated' : 'Có sẵn · HUST',
    aiGenerated,
  };
}

export function CoursesPage() {
  const navigate = useNavigate();
  const [courses, setCourses] = useState<BackendCourseCardItem[]>([]);
  const [library, setLibrary] = useState<LibraryCourseItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [preselectedLibraryId, setPreselectedLibraryId] = useState<string | null>(null);
  const [assessCourseId, setAssessCourseId] = useState<string | null>(null);

  const loadCourses = useCallback(async () => {
    try {
      const [userRes, libRes] = await Promise.all([
        courseApi.list(),
        libraryApi.listCourses().catch(() => ({ courses: [] })),
      ]);
      setCourses((userRes.courses || []).map(mapUserCourseToCard));
      setLibrary(libRes.courses || []);
    } catch {
      // Keep current list on transient error
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadCourses();
  }, [loadCourses]);

  const handleDeleteCourse = async (courseId: string, title: string) => {
    const ok = window.confirm(`Bạn có chắc muốn xóa môn "${title}" và toàn bộ lộ trình của môn này?`);
    if (!ok) return;
    try {
      await courseApi.remove(courseId);
      setCourses((prev) => prev.filter((c) => c.id !== courseId));
    } catch {
      void loadCourses();
    }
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
            Chọn môn để xem lộ trình ôn thi hoặc tải đề cương PDF/DOCX cho AI tự dựng lộ trình
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setPreselectedLibraryId(null);
            setIsAddModalOpen(true);
          }}
          className="inline-flex items-center gap-2 rounded-xl bg-[#9B6BFF] px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#8B5CF6]"
        >
          <Sparkles className="h-4 w-4" />
          <span>Import đề cương bằng AI</span>
        </button>
      </div>

      {loading ? (
        <div className="flex min-h-[40vh] flex-col items-center justify-center gap-3 text-[#94A3B8]">
          <Loader2 className="h-7 w-7 animate-spin text-[#3B82F6]" />
          <p className="text-sm font-medium">Đang tải danh sách môn học...</p>
        </div>
      ) : (
        <>
          {/* Compact Bento Course Cards Grid */}
          <div className="grid max-w-4xl grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {courses.map((item) => (
              <CourseCard
                key={item.id}
                item={item}
                onOpenRoadmap={(id) => navigate('/roadmap', { state: { courseId: id } })}
                onAssessCourse={(id) => setAssessCourseId(id)}
                onDeleteCourse={(id, title) => void handleDeleteCourse(id, title)}
              />
            ))}

            {/* Add New Course Dashed Bento Card */}
            <button
              type="button"
              onClick={() => {
                setPreselectedLibraryId(null);
                setIsAddModalOpen(true);
              }}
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
                Chọn từ thư viện PDF chuẩn hoặc tải tài liệu riêng
              </p>
            </button>
          </div>

          {/* Pre-seeded Shared Library Strip */}
          {library.length > 0 && (
            <div className="mt-10 max-w-4xl">
              <div className="mb-3 flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-[#2EC492]" />
                <h2 className="text-sm font-extrabold uppercase tracking-wider text-[#94A3B8]">
                  Thư viện giáo trình chuẩn nạp sẵn
                </h2>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {library.map((lib) => (
                  <button
                    key={lib.id}
                    type="button"
                    onClick={() => {
                      setPreselectedLibraryId(lib.id);
                      setIsAddModalOpen(true);
                    }}
                    className="flex items-center gap-3 rounded-2xl border border-white/10 bg-[#1B202C]/70 p-3.5 text-left transition-all hover:border-[#3B82F6]/60 hover:bg-[#1B202C]"
                  >
                    <span
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-lg font-extrabold"
                      style={{
                        backgroundColor: `${lib.accentColor || '#3B82F6'}25`,
                        color: lib.accentColor || '#60A5FA',
                      }}
                    >
                      {lib.symbol || '∑'}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-white">{lib.title}</p>
                      <p className="text-xs text-[#94A3B8]">
                        {lib.chapterCount} chương · {lib.topicCount} chủ đề
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </>
      )}

      {/* 2-Step Dark Bento Add Course Modal */}
      <AddCourseModal
        isOpen={isAddModalOpen}
        initialBaseCourseId={preselectedLibraryId}
        onClose={() => setIsAddModalOpen(false)}
        onCourseCreated={() => void loadCourses()}
      />

      {/* Chapter Mastery & AI Diagnostic Modal */}
      <MasteryAssessmentModal
        courseId={assessCourseId}
        onClose={() => setAssessCourseId(null)}
        onUpdated={() => void loadCourses()}
      />
    </section>
  );
}

export default CoursesPage;
