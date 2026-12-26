import { useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Calendar,
  Check,
  FileText,
  FileUp,
  Loader2,
  Play,
  Sparkles,
  X,
} from 'lucide-react';
import type { CourseData, MasteryLevel } from '../../../types/study';
import { parseSyllabusToCourse } from '../../../services/gemini';
import { generateSchedule } from '../../../utils/scheduleEngine';
import { saveStudyPlan } from '../../../services/supabase';
import {
  buildDemoCourseFromText,
  countLessons,
  PRESET_SUBJECTS,
  SAMPLE_SYLLABUS_TEXT,
  type CourseCardTheme,
  type CourseItem,
  type PresetSubjectOption,
} from './coursesData';

interface AddCourseModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCourseCreated: (item: CourseItem) => void;
}

const DAILY_MINUTES_OPTIONS = [30, 45, 60, 90] as const;

function getDefaultExamDate(): string {
  const d = new Date();
  d.setDate(d.getDate() + 14);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

function calcDaysUntil(dateStr: string): number {
  if (!dateStr) return 14;
  const now = new Date();
  const target = new Date(`${dateStr}T23:59:59`);
  const diffMs = target.getTime() - now.getTime();
  const days = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
  return Math.max(3, Math.min(30, Number.isNaN(days) ? 14 : days));
}

function MiuLearnMiniIcon() {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="h-7 w-7 shrink-0"
      aria-hidden="true"
    >
      <path
        d="M7 13.5L9.5 6.5C9.9 5.4 11.3 5.2 12 6.1L15.2 10.2C16.1 10 17 9.9 18 9.9C19 9.9 19.9 10 20.8 10.2L24 6.1C24.7 5.2 26.1 5.4 26.5 6.5L29 13.5C30.3 15.3 31 17.6 31 20.2C31 26.4 25.4 30.5 18 30.5C10.6 30.5 5 26.4 5 20.2C5 17.6 5.7 15.3 7 13.5Z"
        fill="#3B82F6"
      />
      <ellipse cx="18" cy="21" rx="9" ry="7" fill="#FFFFFF" />
      <circle cx="14.5" cy="20" r="1.5" fill="#0E1117" />
      <circle cx="21.5" cy="20" r="1.5" fill="#0E1117" />
      <path
        d="M16.2 23.2C16.8 24 17.6 24 18 23.3C18.4 24 19.2 24 19.8 23.2"
        stroke="#0E1117"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function AddCourseModal({
  isOpen,
  onClose,
  onCourseCreated,
}: AddCourseModalProps) {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [step, setStep] = useState<1 | 2>(1);
  const [selectedPresetKey, setSelectedPresetKey] =
    useState<PresetSubjectOption['key']>('calculus-1');
  const [examDate, setExamDate] = useState<string>(getDefaultExamDate);
  const [dailyMinutes, setDailyMinutes] = useState<number>(45);

  // Step 2: Uploaded/AI-parsed course override & learned topics checklist
  const [customCourse, setCustomCourse] = useState<CourseData | null>(null);
  const [checkedLessonIds, setCheckedLessonIds] = useState<Record<string, boolean>>({});
  const [isDragOver, setIsDragOver] = useState(false);
  const [showPasteBox, setShowPasteBox] = useState(false);
  const [pasteText, setPasteText] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const selectedPreset = useMemo(
    () =>
      PRESET_SUBJECTS.find((s) => s.key === selectedPresetKey) ??
      PRESET_SUBJECTS[0],
    [selectedPresetKey]
  );

  const activeCourse: CourseData = customCourse ?? selectedPreset.course;

  const allLessons = useMemo(
    () =>
      activeCourse.chapters.flatMap((ch) =>
        ch.lessons.map((lesson) => ({
          id: lesson.id,
          chapterId: ch.id,
          title: lesson.title,
          chapterTitle: ch.title,
        }))
      ),
    [activeCourse]
  );

  const learnedCount = useMemo(
    () => allLessons.filter((l) => checkedLessonIds[l.id]).length,
    [allLessons, checkedLessonIds]
  );

  if (!isOpen) return null;

  const handleSelectPreset = (key: PresetSubjectOption['key']) => {
    setSelectedPresetKey(key);
    setCustomCourse(null);
    setCheckedLessonIds({});
    setAiError(null);
  };

  const toggleLessonChecked = (lessonId: string) => {
    setCheckedLessonIds((prev) => ({
      ...prev,
      [lessonId]: !prev[lessonId],
    }));
  };

  const analyzeTextWithGemini = async (rawText: string) => {
    setAiError(null);
    setAiLoading(true);
    try {
      const parsed = await parseSyllabusToCourse(rawText);
      setCustomCourse({ ...parsed, aiGenerated: true });
      setCheckedLessonIds({});
      setShowPasteBox(false);
      setPasteText('');
    } catch (err) {
      setAiError(
        err instanceof Error
          ? err.message
          : 'Không thể phân tích tài liệu bằng AI.'
      );
    } finally {
      setAiLoading(false);
    }
  };

  const handleProcessFile = async (file: File) => {
    setAiError(null);

    if (file.name.toLowerCase().endsWith('.json')) {
      try {
        const text = await file.text();
        const json = JSON.parse(text) as Partial<CourseData>;
        if (json.title && Array.isArray(json.chapters) && json.chapters.length > 0) {
          setCustomCourse({
            id: json.id || `ai-course-${Date.now()}`,
            title: json.title,
            description: json.description,
            aiGenerated: true,
            chapters: json.chapters,
          });
          setCheckedLessonIds({});
          return;
        }
        await analyzeTextWithGemini(text);
        return;
      } catch {
        setAiError('Tệp JSON không đúng định dạng.');
        return;
      }
    }

    if (
      file.type === 'text/plain' ||
      file.name.toLowerCase().endsWith('.txt') ||
      file.name.toLowerCase().endsWith('.md')
    ) {
      const text = await file.text();
      await analyzeTextWithGemini(text);
      return;
    }

    // PDF, DOCX, or Image: synthesize filename syllabus prompt for Gemini
    const baseName = file.name.replace(/\.[^.]+$/, '');
    const promptSeed = `Môn: ${baseName}\nTệp tài liệu tải lên: ${file.name}\nHãy tạo đề cương ôn thi đại học chi tiết gồm 4 chương trọng tâm cho môn "${baseName}".`;
    await analyzeTextWithGemini(promptSeed);
  };

  const handleFileInputChange = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    await handleProcessFile(file);
    e.target.value = '';
  };

  const handleDrop = async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (!file) return;
    await handleProcessFile(file);
  };

  const handleUseDemoAiFallback = () => {
    const source = pasteText.trim() || SAMPLE_SYLLABUS_TEXT;
    const demoCourse = buildDemoCourseFromText(source);
    setCustomCourse(demoCourse);
    setCheckedLessonIds({});
    setAiError(null);
    setShowPasteBox(false);
  };

  const finalizeAndNavigate = async (useSampleQuickStart = false) => {
    setSubmitting(true);
    const courseToSave = useSampleQuickStart
      ? selectedPreset.course
      : activeCourse;
    const totalDays = calcDaysUntil(examDate);

    const chapterMastery: Record<string, MasteryLevel> = Object.fromEntries(
      courseToSave.chapters.map((ch) => {
        if (useSampleQuickStart) return [ch.id, 'vague' as MasteryLevel];
        const total = ch.lessons.length;
        const done = ch.lessons.filter((l) => checkedLessonIds[l.id]).length;
        if (total > 0 && done === total) return [ch.id, 'solid' as MasteryLevel];
        if (done > 0) return [ch.id, 'vague' as MasteryLevel];
        return [ch.id, 'unknown' as MasteryLevel];
      })
    );

    const scheduleDays = generateSchedule(
      courseToSave,
      chapterMastery,
      totalDays
    );

    await saveStudyPlan({
      course_title: courseToSave.title,
      total_days: totalDays,
      chapter_mastery: chapterMastery,
      course_data: courseToSave,
      schedule_days: scheduleDays,
    });

    const totalTopicCount = countLessons(courseToSave);
    const initialProgress =
      !useSampleQuickStart && totalTopicCount > 0
        ? Math.round((learnedCount / totalTopicCount) * 100)
        : 0;

    const theme: CourseCardTheme = courseToSave.aiGenerated
      ? 'blue'
      : selectedPreset.theme;

    onCourseCreated({
      course: courseToSave,
      theme,
      artwork: courseToSave.aiGenerated ? 'ai' : selectedPreset.artwork,
      badgeText: courseToSave.aiGenerated ? 'AI-generated' : 'Có sẵn · HUST',
      progress: initialProgress,
    });

    setSubmitting(false);
    onClose();
    navigate('/roadmap');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg overflow-hidden rounded-3xl border border-white/10 bg-[#1B202C] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Modal Header */}
        <div className="flex items-center justify-between gap-3 border-b border-white/5 bg-[#11151F] px-5 py-3.5">
          <div className="flex items-center gap-2">
            <MiuLearnMiniIcon />
            <span className="text-base font-extrabold tracking-tight text-white">
              MiuLearn
            </span>
          </div>

          <div className="flex items-center gap-2">
            {/* 2-Step Pill Switcher */}
            <div className="flex items-center rounded-full border border-white/5 bg-[#0E1117] p-1">
              <button
                type="button"
                onClick={() => setStep(1)}
                className={`rounded-full px-3 py-1 text-xs font-bold transition-colors ${
                  step === 1
                    ? 'bg-[#3B82F6] text-white'
                    : 'text-[#94A3B8] hover:text-white'
                }`}
              >
                Chọn môn
              </button>
              <button
                type="button"
                onClick={() => setStep(2)}
                className={`rounded-full px-3 py-1 text-xs font-bold transition-colors ${
                  step === 2
                    ? 'bg-[#3B82F6] text-white'
                    : 'text-[#94A3B8] hover:text-white'
                }`}
              >
                Nhập tài liệu
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1.5 text-[#94A3B8] transition-colors hover:bg-white/5 hover:text-white"
              aria-label="Đóng"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-6">
          {step === 1 ? (
            /* STEP 1: Chọn môn & Ngày thi */
            <div>
              <h2 className="text-xl font-extrabold tracking-tight text-[#F8FAFC]">
                Bạn muốn ôn môn nào?
              </h2>
              <p className="mt-1 text-sm text-[#94A3B8]">
                Chọn môn và thời gian ôn tập trước ngày thi.
              </p>

              {/* 3 Preset Subject Cards */}
              <div className="mt-5 grid grid-cols-3 gap-3">
                {PRESET_SUBJECTS.map((subj) => {
                  const isSelected = selectedPresetKey === subj.key;
                  return (
                    <button
                      key={subj.key}
                      type="button"
                      onClick={() => handleSelectPreset(subj.key)}
                      className={`flex flex-col items-center justify-center rounded-2xl border px-3 py-4 transition-all ${
                        isSelected
                          ? 'border-[#3B82F6] bg-blue-500/15'
                          : 'border-white/10 bg-[#0E1117] hover:border-white/20'
                      }`}
                    >
                      <span
                        className={`flex h-10 w-10 items-center justify-center rounded-xl text-xl font-bold ${subj.iconBgClass} ${subj.iconTextClass}`}
                      >
                        {subj.symbol}
                      </span>
                      <span
                        className={`mt-2.5 text-xs font-bold sm:text-sm ${
                          isSelected ? 'text-white' : 'text-[#94A3B8]'
                        }`}
                      >
                        {subj.shortLabel}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Exam Date Input */}
              <div className="mt-5">
                <label
                  htmlFor="exam-date-input"
                  className="block text-xs font-bold text-[#F8FAFC]"
                >
                  Ngày thi
                </label>
                <div className="relative mt-2">
                  <Calendar className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
                  <input
                    id="exam-date-input"
                    type="date"
                    value={examDate}
                    onChange={(e) => setExamDate(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-[#0E1117] py-2.5 pr-4 pl-10 text-sm font-bold text-[#F8FAFC] color-scheme-dark focus:border-[#3B82F6] focus:outline-none"
                  />
                </div>
              </div>

              {/* Daily Study Time */}
              <div className="mt-5">
                <span className="block text-xs font-bold text-[#F8FAFC]">
                  Thời gian học mỗi ngày
                </span>
                <div className="mt-2 grid grid-cols-4 gap-2">
                  {DAILY_MINUTES_OPTIONS.map((mins) => {
                    const isSelected = dailyMinutes === mins;
                    return (
                      <button
                        key={mins}
                        type="button"
                        onClick={() => setDailyMinutes(mins)}
                        className={`rounded-xl border py-2.5 text-xs font-bold transition-all ${
                          isSelected
                            ? 'border-[#3B82F6] bg-blue-500/15 text-white'
                            : 'border-white/10 bg-[#0E1117] text-[#94A3B8] hover:border-white/20 hover:text-white'
                        }`}
                      >
                        {mins} phút
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Primary CTA */}
              <button
                type="button"
                onClick={() => setStep(2)}
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-[#3B82F6] py-3 text-sm font-bold text-white transition-colors hover:bg-blue-500"
              >
                <span>Tiếp tục</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              {/* Quick Sample Roadmap Link */}
              <div className="mt-3.5 text-center">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => void finalizeAndNavigate(true)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#60A5FA] transition-colors hover:text-[#93C5FD] disabled:opacity-50"
                >
                  <Play className="h-3.5 w-3.5" />
                  <span>Thử với lộ trình mẫu</span>
                </button>
              </div>
            </div>
          ) : (
            /* STEP 2: Nhập tài liệu & Chọn kiến thức đã học */
            <div>
              <h2 className="text-xl font-extrabold tracking-tight text-[#F8FAFC]">
                Tài liệu của bạn
              </h2>
              <p className="mt-1 text-sm text-[#94A3B8]">
                {activeCourse.title} đã có đề cương mẫu. Bạn có thể bổ sung tài
                liệu.
              </p>

              {/* Upload Dropzone */}
              <div
                onClick={() => !aiLoading && fileInputRef.current?.click()}
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragOver(true);
                }}
                onDragLeave={() => setIsDragOver(false)}
                onDrop={(e) => void handleDrop(e)}
                className={`mt-4 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-4 py-5 text-center transition-colors ${
                  isDragOver
                    ? 'border-[#3B82F6] bg-blue-500/15'
                    : 'border-blue-500/40 bg-blue-500/5 hover:border-blue-500/70 hover:bg-blue-500/10'
                }`}
              >
                {aiLoading ? (
                  <>
                    <Loader2 className="h-6 w-6 animate-spin text-[#60A5FA]" />
                    <p className="mt-2 text-sm font-bold text-[#F8FAFC]">
                      Đang phân tích tài liệu bằng AI...
                    </p>
                  </>
                ) : (
                  <>
                    <FileUp className="h-6 w-6 text-[#60A5FA]" />
                    <p className="mt-2 text-sm font-bold text-[#60A5FA]">
                      Kéo thả hoặc chọn tệp từ máy
                    </p>
                    <p className="mt-0.5 text-xs text-[#94A3B8]">
                      PDF, DOCX, ảnh hoặc JSON
                    </p>
                  </>
                )}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.docx,.txt,.md,.json,image/*"
                  onChange={(e) => void handleFileInputChange(e)}
                  className="hidden"
                />
              </div>

              {/* Optional Quick Paste Syllabus Toggle */}
              <div className="mt-2 flex justify-end">
                <button
                  type="button"
                  onClick={() => setShowPasteBox((v) => !v)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#9B6BFF] hover:text-[#C4B5FD]"
                >
                  <Sparkles className="h-3 w-3" />
                  <span>
                    {showPasteBox
                      ? 'Ẩn ô dán đề cương'
                      : 'Hoặc dán text đề cương cho AI'}
                  </span>
                </button>
              </div>

              {showPasteBox && (
                <div className="mt-2 space-y-2 rounded-2xl border border-white/10 bg-[#0E1117] p-3">
                  <textarea
                    rows={3}
                    value={pasteText}
                    onChange={(e) => setPasteText(e.target.value)}
                    placeholder="Dán danh sách chương / đề cương môn học..."
                    className="w-full resize-none bg-transparent text-xs text-[#F8FAFC] placeholder-[#64748B] focus:outline-none"
                  />
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setPasteText(SAMPLE_SYLLABUS_TEXT)}
                      className="text-xs font-medium text-[#94A3B8] hover:text-white"
                    >
                      Điền mẫu
                    </button>
                    <button
                      type="button"
                      disabled={aiLoading || !pasteText.trim()}
                      onClick={() => void analyzeTextWithGemini(pasteText)}
                      className="rounded-lg bg-[#9B6BFF] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#8B5CF6] disabled:opacity-50"
                    >
                      Phân tích AI
                    </button>
                  </div>
                </div>
              )}

              {aiError && (
                <div className="mt-3 rounded-xl border border-[#F45D32]/30 bg-[#F45D32]/10 p-3 text-xs text-[#FFD1B8]">
                  <p className="font-medium">{aiError}</p>
                  <button
                    type="button"
                    onClick={handleUseDemoAiFallback}
                    className="mt-2 inline-flex items-center gap-1 rounded-lg bg-[#9B6BFF] px-2.5 py-1 text-xs font-bold text-white hover:bg-[#8B5CF6]"
                  >
                    <Sparkles className="h-3 w-3" />
                    <span>Dùng đề cương AI mẫu (Demo)</span>
                  </button>
                </div>
              )}

              {/* Current Document Summary Card */}
              <div className="mt-3.5 flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#0E1117] px-3.5 py-3">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-500/15 text-[#60A5FA]">
                    <FileText className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-[#F8FAFC]">
                      {activeCourse.title} ·{' '}
                      {activeCourse.aiGenerated
                        ? 'Đề cương AI'
                        : 'Đề cương mẫu'}
                    </p>
                    <p className="text-xs text-[#94A3B8]">
                      {activeCourse.chapters.length} chương ·{' '}
                      {countLessons(activeCourse)} chủ đề
                    </p>
                  </div>
                </div>

                {activeCourse.aiGenerated ? (
                  <span className="shrink-0 rounded-full bg-[#9B6BFF]/15 px-2.5 py-1 text-xs font-bold text-[#9B6BFF]">
                    AI-generated
                  </span>
                ) : (
                  <span className="shrink-0 rounded-full bg-[#2EC492]/15 px-2.5 py-1 text-xs font-bold text-[#2EC492]">
                    Đã có sẵn
                  </span>
                )}
              </div>

              {/* Divider */}
              <hr className="my-4 border-white/10" />

              {/* Learned Topics Checklist */}
              <div>
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-[#F8FAFC]">
                    Bạn đã học phần nào?
                  </h3>
                  <span className="text-xs font-bold text-[#3B82F6] tabular-nums">
                    {learnedCount}/{allLessons.length} chủ đề
                  </span>
                </div>

                <div className="mt-3 max-h-44 space-y-2 overflow-y-auto pr-1">
                  {allLessons.map((lesson) => {
                    const checked = Boolean(checkedLessonIds[lesson.id]);
                    return (
                      <label
                        key={lesson.id}
                        className={`flex cursor-pointer items-center gap-3 rounded-xl border px-3 py-2 text-sm transition-colors ${
                          checked
                            ? 'border-[#3B82F6]/50 bg-blue-500/10 text-white'
                            : 'border-white/5 bg-[#0E1117]/70 text-[#CBD5E1] hover:border-white/15'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleLessonChecked(lesson.id)}
                          className="sr-only"
                        />
                        <span
                          className={`flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-md border transition-colors ${
                            checked
                              ? 'border-[#3B82F6] bg-[#3B82F6] text-white'
                              : 'border-white/25 bg-[#0E1117]'
                          }`}
                        >
                          {checked && <Check className="h-3 w-3 stroke-[3]" />}
                        </span>
                        <span className="truncate text-xs font-medium sm:text-sm">
                          {lesson.title}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Bottom Action Buttons */}
              <div className="mt-5 flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="w-1/3 rounded-xl border border-white/10 bg-[#0E1117] py-2.5 text-sm font-bold text-[#F8FAFC] transition-colors hover:bg-white/5"
                >
                  Quay lại
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => void finalizeAndNavigate(false)}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#3B82F6] py-2.5 text-sm font-bold text-white transition-colors hover:bg-blue-500 disabled:opacity-50"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Đang tạo lộ trình...</span>
                    </>
                  ) : (
                    <>
                      <span>Tạo lộ trình</span>
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
