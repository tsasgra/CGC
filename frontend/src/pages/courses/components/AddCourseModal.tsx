import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Calendar,
  Check,
  FileText,
  FileUp,
  Loader2,
  Play,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import {
  ApiError,
  courseApi,
  libraryApi,
  roadmapApi,
  type LibraryCourseItem,
  type SyllabusTreeDTO,
} from '../../../services/api';
import { SAMPLE_SYLLABUS_TEXT } from './coursesData';

interface AddCourseModalProps {
  isOpen: boolean;
  initialBaseCourseId?: string | null;
  onClose: () => void;
  onCourseCreated: () => void;
}

const DAILY_MINUTES_OPTIONS = [30, 45, 60, 90] as const;

type StagedFileRole = 'auto' | 'supplementary' | 'exam_outline' | 'syllabus_json';

interface StagedFile {
  id: string;
  file: File;
  role: StagedFileRole;
}

function getDefaultExamDate(): string {
  const d = new Date();
  d.setDate(d.getDate() + 14);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

function parsePlainTextToSyllabusJsonFile(rawText: string, fallbackTitle: string): File {
  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  let title = fallbackTitle || 'Môn học tùy chỉnh';
  const chapters: Array<{
    code: string;
    title: string;
    order: number;
    topics: Array<{ code: string; title: string; estimatedMinutes: number }>;
  }> = [];

  for (const line of lines) {
    if (/^môn\s*:/i.test(line)) {
      title = line.replace(/^môn\s*:/i, '').trim() || title;
      continue;
    }
    if (/^(chương|chapter|phần|part)\s*\d*/i.test(line)) {
      const idx = chapters.length + 1;
      chapters.push({
        code: String(idx),
        title: line,
        order: idx,
        topics: [],
      });
      continue;
    }
    if (chapters.length === 0) {
      chapters.push({
        code: '1',
        title: `Chương 1. ${title}`,
        order: 1,
        topics: [],
      });
    }
    const cur = chapters[chapters.length - 1];
    const topicIdx = cur.topics.length + 1;
    cur.topics.push({
      code: `${cur.code}.${topicIdx}`,
      title: line.replace(/^[-•*\d.)]+\s*/, ''),
      estimatedMinutes: 35,
    });
  }

  const nonEmptyChapters = chapters
    .filter((ch) => ch.topics.length > 0 || chapters.length === 1)
    .map((ch, idx) => ({
      ...ch,
      order: idx + 1,
      topics:
        ch.topics.length > 0
          ? ch.topics
          : [{ code: `${idx + 1}.1`, title: ch.title, estimatedMinutes: 35 }],
    }));

  if (nonEmptyChapters.length === 0) {
    nonEmptyChapters.push({
      code: '1',
      title: `Chương 1. Tổng quan ${title}`,
      order: 1,
      topics: [
        { code: '1.1', title: 'Kiến thức nền tảng & định nghĩa', estimatedMinutes: 35 },
        { code: '1.2', title: 'Bài tập trọng tâm ôn thi', estimatedMinutes: 40 },
      ],
    });
  }

  const jsonPayload = JSON.stringify({ title, chapters: nonEmptyChapters }, null, 2);
  return new File([jsonPayload], 'de-cuong-dan-tay.json', { type: 'application/json' });
}

async function pollJobUntilDone(
  courseId: string,
  jobId: string,
  onProgress?: (progress: number, status: string) => void,
): Promise<void> {
  const maxAttempts = 45; // up to ~45s
  for (let i = 0; i < maxAttempts; i += 1) {
    const job = await courseApi.getJobStatus(courseId, jobId);
    onProgress?.(job.progress ?? 50, job.status);
    if (job.status === 'completed') return;
    if (job.status === 'failed') {
      throw new Error(job.errorMessage || 'AI Service xử lý tài liệu thất bại.');
    }
    await new Promise((r) => window.setTimeout(r, 1000));
  }
  throw new Error('Hết thời gian chờ AI Service xử lý tài liệu.');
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
  initialBaseCourseId,
  onClose,
  onCourseCreated,
}: AddCourseModalProps) {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [step, setStep] = useState<1 | 2>(1);
  const [libraryCourses, setLibraryCourses] = useState<LibraryCourseItem[]>([]);
  const [loadingLibrary, setLoadingLibrary] = useState(false);

  // 'custom' means private_only mode; otherwise a baseCourseId UUID from backend library
  const [selectedSource, setSelectedSource] = useState<string>('');
  const [customTitle, setCustomTitle] = useState('');
  const [examDate, setExamDate] = useState<string>(getDefaultExamDate);
  const [dailyMinutes, setDailyMinutes] = useState<number>(45);

  // Base syllabus tree fetched from GET /api/library/courses/:id
  const [baseSyllabus, setBaseSyllabus] = useState<SyllabusTreeDTO | null>(null);
  const [checkedTopicIds, setCheckedTopicIds] = useState<Record<string, boolean>>({});

  // Private documents staged for upload to POST /api/courses/:id/documents
  const [stagedFiles, setStagedFiles] = useState<StagedFile[]>([]);
  const [isDragOver, setIsDragOver] = useState(false);
  const [showPasteBox, setShowPasteBox] = useState(false);
  const [pasteText, setPasteText] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setStep(1);
    setError(null);
    setStatusMessage(null);
    setStagedFiles([]);
    setCheckedTopicIds({});
    setShowPasteBox(false);
    setPasteText('');

    let active = true;
    setLoadingLibrary(true);
    void libraryApi
      .listCourses()
      .then((res) => {
        if (!active) return;
        setLibraryCourses(res.courses || []);
        if (initialBaseCourseId && res.courses.some((c) => c.id === initialBaseCourseId)) {
          setSelectedSource(initialBaseCourseId);
        } else if (res.courses.length > 0) {
          setSelectedSource(res.courses[0].id);
        } else {
          setSelectedSource('custom');
        }
      })
      .catch(() => {
        if (active) setSelectedSource('custom');
      })
      .finally(() => {
        if (active) setLoadingLibrary(false);
      });

    return () => {
      active = false;
    };
  }, [isOpen, initialBaseCourseId]);

  useEffect(() => {
    if (!isOpen || !selectedSource || selectedSource === 'custom') {
      setBaseSyllabus(null);
      return;
    }
    let active = true;
    void libraryApi
      .getCourse(selectedSource)
      .then((res) => {
        if (!active) return;
        setBaseSyllabus(res.baseSyllabusTree || null);
        setCheckedTopicIds({});
      })
      .catch(() => {
        if (active) setBaseSyllabus(null);
      });
    return () => {
      active = false;
    };
  }, [isOpen, selectedSource]);

  const selectedLibraryCourse = useMemo(
    () => libraryCourses.find((c) => c.id === selectedSource) ?? null,
    [libraryCourses, selectedSource],
  );

  const isCustomMode = selectedSource === 'custom';

  const flatTopics = useMemo(
    () =>
      (baseSyllabus?.chapters || []).flatMap((ch) =>
        (ch.topics || []).map((t) => ({
          id: t.id,
          code: t.code,
          title: t.title,
          chapterTitle: ch.title,
        })),
      ),
    [baseSyllabus],
  );

  const learnedCount = useMemo(
    () => flatTopics.filter((t) => checkedTopicIds[t.id]).length,
    [flatTopics, checkedTopicIds],
  );

  if (!isOpen) return null;

  const addFilesToStage = (fileList: FileList | File[]) => {
    setError(null);
    const items = Array.from(fileList);
    const next: StagedFile[] = [];
    for (const f of items) {
      const lower = f.name.toLowerCase();
      const role: StagedFileRole = lower.endsWith('.json')
        ? 'syllabus_json'
        : lower.includes('de-cuong') || lower.includes('decuong') || lower.includes('exam')
          ? 'exam_outline'
          : 'auto';
      next.push({
        id: `${f.name}-${f.size}-${Date.now()}-${Math.random()}`,
        file: f,
        role,
      });
    }
    setStagedFiles((prev) => [...prev, ...next].slice(0, 10));
  };

  const handleStagePastedText = () => {
    if (!pasteText.trim()) return;
    const title = customTitle.trim() || selectedLibraryCourse?.title || 'Môn học mới';
    const jsonFile = parsePlainTextToSyllabusJsonFile(pasteText, title);
    setStagedFiles((prev) => [
      ...prev,
      { id: `pasted-${Date.now()}`, file: jsonFile, role: 'syllabus_json' },
    ]);
    setPasteText('');
    setShowPasteBox(false);
    setError(null);
  };

  const handleQuickDemo = async () => {
    setSubmitting(true);
    setError(null);
    setStatusMessage('Đang khởi tạo lộ trình mẫu từ Backend...');
    try {
      const res = await courseApi.createDemo(
        selectedLibraryCourse ? selectedLibraryCourse.id : undefined,
      );
      onCourseCreated();
      onClose();
      navigate('/roadmap', { state: { courseId: res.course.id } });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Không thể tạo lộ trình mẫu.');
    } finally {
      setSubmitting(false);
      setStatusMessage(null);
    }
  };

  const handleCreateCourseAndRoadmap = async () => {
    setError(null);
    const finalTitle = isCustomMode
      ? customTitle.trim() || 'Môn học tự tạo'
      : selectedLibraryCourse?.title || 'Môn học mới';

    if (isCustomMode && stagedFiles.length === 0) {
      setError(
        'Với môn tự tạo, vui lòng tải lên ít nhất 1 tài liệu (PDF, DOCX, ảnh hoặc JSON) hoặc dán đề cương.',
      );
      return;
    }

    const mode: 'shared_only' | 'shared_plus_private' | 'private_only' = isCustomMode
      ? 'private_only'
      : stagedFiles.length > 0
        ? 'shared_plus_private'
        : 'shared_only';

    setSubmitting(true);
    try {
      setStatusMessage('Đang khởi tạo môn học trên Backend...');
      const created = await courseApi.create({
        mode,
        ...(selectedLibraryCourse ? { baseCourseId: selectedLibraryCourse.id } : {}),
        title: finalTitle,
        examDateTime: `${examDate}T08:00:00.000Z`,
        dailyStudyMinutes: dailyMinutes,
      });

      const courseId = created.course.id;

      // Upload private documents & run AI ingest + AI syllabus merger/builder if files attached
      if (stagedFiles.length > 0) {
        setStatusMessage(`Đang tải ${stagedFiles.length} tài liệu lên & kích hoạt AI Pipeline...`);
        const uploaded = await courseApi.uploadDocuments(
          courseId,
          stagedFiles.map((s) => s.file),
          stagedFiles.map((s) => s.role),
        );

        for (const doc of uploaded.documents) {
          if (doc.status !== 'ready' && doc.jobId) {
            setStatusMessage(`AI đang trích xuất & embedding "${doc.fileName}"...`);
            await pollJobUntilDone(courseId, doc.jobId);
          }
        }

        setStatusMessage(
          mode === 'private_only'
            ? 'AI đang dựng cây kiến thức từ tài liệu của bạn...'
            : 'AI Merger đang hợp nhất tài liệu vào đề cương gốc...',
        );
        const buildJob = await courseApi.buildSyllabus(
          courseId,
          uploaded.documents.map((d) => d.id),
        );
        await pollJobUntilDone(courseId, buildJob.jobId);
      }

      setStatusMessage('Đang chạy thuật toán xếp lịch lộ trình đến ngày thi...');
      const knownTopicIds = Object.entries(checkedTopicIds)
        .filter(([, checked]) => checked)
        .map(([id]) => id);

      await roadmapApi.generate(courseId, {
        assessmentMode: 'self_assess',
        knownTopicIds,
        dailyStudyMinutes: dailyMinutes,
        strategy: 'normal',
      });

      onCourseCreated();
      onClose();
      navigate('/roadmap', { state: { courseId } });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Không thể tạo khóa học & lộ trình. Vui lòng thử lại.',
      );
    } finally {
      setSubmitting(false);
      setStatusMessage(null);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      onClick={() => !submitting && onClose()}
    >
      <div
        className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-white/10 bg-[#1B202C] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Modal Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-white/5 bg-[#11151F] px-5 py-3.5">
          <div className="flex items-center gap-2">
            <MiuLearnMiniIcon />
            <span className="text-base font-extrabold tracking-tight text-white">
              MiuLearn
            </span>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center rounded-full border border-white/5 bg-[#0E1117] p-1">
              <button
                type="button"
                disabled={submitting}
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
                disabled={submitting}
                onClick={() => setStep(2)}
                className={`rounded-full px-3 py-1 text-xs font-bold transition-colors ${
                  step === 2
                    ? 'bg-[#3B82F6] text-white'
                    : 'text-[#94A3B8] hover:text-white'
                }`}
              >
                Tài liệu & AI
              </button>
            </div>

            <button
              type="button"
              disabled={submitting}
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
          {error && (
            <div
              role="alert"
              className="mb-4 flex items-start gap-2 rounded-xl border border-[#F45D32]/40 bg-[#F45D32]/10 p-3 text-xs font-medium text-[#FFD1B8]"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#F45D32]" />
              <span>{error}</span>
            </div>
          )}

          {statusMessage && (
            <div
              role="status"
              className="mb-4 flex items-center gap-2.5 rounded-xl border border-[#3B82F6]/40 bg-[#3B82F6]/15 p-3 text-xs font-semibold text-[#BFDBFE]"
            >
              <Loader2 className="h-4 w-4 shrink-0 animate-spin text-[#60A5FA]" />
              <span>{statusMessage}</span>
            </div>
          )}

          {step === 1 ? (
            <div>
              <h2 className="text-xl font-extrabold tracking-tight text-[#F8FAFC]">
                Bạn muốn ôn môn nào?
              </h2>
              <p className="mt-1 text-sm text-[#94A3B8]">
                Chọn môn có sẵn từ thư viện hoặc tải tài liệu môn riêng để AI dựng lộ trình.
              </p>

              {loadingLibrary ? (
                <div className="mt-5 flex items-center justify-center gap-2 py-6 text-xs text-[#94A3B8]">
                  <Loader2 className="h-4 w-4 animate-spin text-[#3B82F6]" />
                  <span>Đang tải thư viện môn học...</span>
                </div>
              ) : (
                <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                  {libraryCourses.map((subj) => {
                    const isSelected = selectedSource === subj.id;
                    return (
                      <button
                        key={subj.id}
                        type="button"
                        onClick={() => {
                          setSelectedSource(subj.id);
                          setError(null);
                        }}
                        className={`flex flex-col items-center justify-center rounded-2xl border px-3 py-3.5 text-center transition-all ${
                          isSelected
                            ? 'border-[#3B82F6] bg-blue-500/15'
                            : 'border-white/10 bg-[#0E1117] hover:border-white/20'
                        }`}
                      >
                        <span
                          className="flex h-10 w-10 items-center justify-center rounded-xl text-xl font-bold text-white"
                          style={{ backgroundColor: `${subj.accentColor || '#3B82F6'}30`, color: subj.accentColor || '#60A5FA' }}
                        >
                          {subj.symbol || '∑'}
                        </span>
                        <span
                          className={`mt-2 line-clamp-1 text-xs font-bold ${
                            isSelected ? 'text-white' : 'text-[#94A3B8]'
                          }`}
                        >
                          {subj.title}
                        </span>
                        <span className="mt-0.5 text-[10px] text-[#64748B]">
                          {subj.chapterCount} chương · {subj.topicCount} bài
                        </span>
                      </button>
                    );
                  })}

                  {/* Private-only custom subject option */}
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedSource('custom');
                      setError(null);
                    }}
                    className={`flex flex-col items-center justify-center rounded-2xl border px-3 py-3.5 text-center transition-all ${
                      isCustomMode
                        ? 'border-[#9B6BFF] bg-[#9B6BFF]/15'
                        : 'border-dashed border-white/15 bg-[#0E1117] hover:border-[#9B6BFF]/50'
                    }`}
                  >
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#9B6BFF]/20 text-[#C4B5FD]">
                      <Sparkles className="h-5 w-5" />
                    </span>
                    <span
                      className={`mt-2 text-xs font-bold ${
                        isCustomMode ? 'text-white' : 'text-[#94A3B8]'
                      }`}
                    >
                      Môn khác (AI)
                    </span>
                    <span className="mt-0.5 text-[10px] text-[#64748B]">
                      Tải PDF / DOCX
                    </span>
                  </button>
                </div>
              )}

              {isCustomMode && (
                <div className="mt-4">
                  <label
                    htmlFor="custom-course-title"
                    className="block text-xs font-bold text-[#F8FAFC]"
                  >
                    Tên môn học
                  </label>
                  <input
                    id="custom-course-title"
                    type="text"
                    value={customTitle}
                    onChange={(e) => setCustomTitle(e.target.value)}
                    placeholder="Ví dụ: Xác suất thống kê, Vật lý đại cương..."
                    className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#0E1117] px-3.5 py-2.5 text-sm text-white placeholder:text-[#64748B] focus:border-[#9B6BFF] focus:outline-none"
                  />
                </div>
              )}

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
                disabled={submitting}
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
                  onClick={() => void handleQuickDemo()}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#60A5FA] transition-colors hover:text-[#93C5FD] disabled:opacity-50"
                >
                  <Play className="h-3.5 w-3.5" />
                  <span>Tạo nhanh lộ trình mẫu (Demo 5/12 bài)</span>
                </button>
              </div>
            </div>
          ) : (
            <div>
              <h2 className="text-xl font-extrabold tracking-tight text-[#F8FAFC]">
                Tài liệu & AI Merger
              </h2>
              <p className="mt-1 text-sm text-[#94A3B8]">
                {isCustomMode
                  ? 'Tải lên PDF, DOCX, ảnh slide hoặc JSON để AI dựng toàn bộ cây kiến thức.'
                  : `${selectedLibraryCourse?.title} đã có đề cương chuẩn. Bạn có thể tải thêm đề cương/slide riêng để AI hợp nhất.`}
              </p>

              {/* Upload Dropzone */}
              <div
                onClick={() => !submitting && fileInputRef.current?.click()}
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragOver(true);
                }}
                onDragLeave={() => setIsDragOver(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragOver(false);
                  if (e.dataTransfer.files?.length) {
                    addFilesToStage(e.dataTransfer.files);
                  }
                }}
                className={`mt-4 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-4 py-5 text-center transition-colors ${
                  isDragOver
                    ? 'border-[#3B82F6] bg-blue-500/15'
                    : 'border-blue-500/40 bg-blue-500/5 hover:border-blue-500/70 hover:bg-blue-500/10'
                }`}
              >
                <FileUp className="h-6 w-6 text-[#60A5FA]" />
                <p className="mt-2 text-sm font-bold text-[#60A5FA]">
                  Kéo thả hoặc chọn tệp từ máy
                </p>
                <p className="mt-0.5 text-xs text-[#94A3B8]">
                  Hỗ trợ PDF, DOCX, JPG/PNG/WEBP hoặc JSON (tối đa 20MB / tệp)
                </p>
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  accept=".pdf,.docx,.json,image/png,image/jpeg,image/webp"
                  onChange={(e) => {
                    if (e.target.files?.length) addFilesToStage(e.target.files);
                    e.target.value = '';
                  }}
                  className="hidden"
                />
              </div>

              {/* Quick Paste Syllabus Toggle */}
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
                      : 'Hoặc dán danh sách chương / mục lục'}
                  </span>
                </button>
              </div>

              {showPasteBox && (
                <div className="mt-2 space-y-2 rounded-2xl border border-white/10 bg-[#0E1117] p-3">
                  <textarea
                    rows={4}
                    value={pasteText}
                    onChange={(e) => setPasteText(e.target.value)}
                    placeholder="Dán danh sách chương & chủ đề..."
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
                      disabled={!pasteText.trim()}
                      onClick={handleStagePastedText}
                      className="rounded-lg bg-[#9B6BFF] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#8B5CF6] disabled:opacity-50"
                    >
                      Đính kèm làm đề cương JSON
                    </button>
                  </div>
                </div>
              )}

              {/* Staged Private Files List */}
              {stagedFiles.length > 0 && (
                <div className="mt-3 space-y-2">
                  {stagedFiles.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#0E1117] px-3 py-2"
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <FileText className="h-4 w-4 shrink-0 text-[#9B6BFF]" />
                        <div className="min-w-0">
                          <p className="truncate text-xs font-bold text-white">
                            {item.file.name}
                          </p>
                          <p className="text-[10px] text-[#94A3B8]">
                            {(item.file.size / 1024).toFixed(1)} KB
                          </p>
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-1.5">
                        <select
                          value={item.role}
                          onChange={(e) =>
                            setStagedFiles((prev) =>
                              prev.map((s) =>
                                s.id === item.id
                                  ? { ...s, role: e.target.value as StagedFileRole }
                                  : s,
                              ),
                            )
                          }
                          className="rounded-lg border border-white/10 bg-[#1B202C] px-2 py-1 text-[11px] font-semibold text-[#CBD5E1] focus:outline-none"
                        >
                          <option value="auto">AI tự nhận diện</option>
                          <option value="supplementary">Tài liệu bổ sung</option>
                          <option value="exam_outline">Đề cương / Đề thi</option>
                          <option value="syllabus_json">Đề cương JSON</option>
                        </select>
                        <button
                          type="button"
                          onClick={() =>
                            setStagedFiles((prev) => prev.filter((s) => s.id !== item.id))
                          }
                          className="rounded-lg p-1 text-[#94A3B8] hover:bg-white/5 hover:text-[#F45D32]"
                          aria-label="Xóa tệp"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Learned Topics Checklist (when using base library course) */}
              {!isCustomMode && flatTopics.length > 0 && (
                <>
                  <hr className="my-4 border-white/10" />
                  <div>
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-bold text-[#F8FAFC]">
                        Bạn đã học phần nào?
                      </h3>
                      <span className="text-xs font-bold text-[#3B82F6] tabular-nums">
                        {learnedCount}/{flatTopics.length} chủ đề
                      </span>
                    </div>

                    <div className="mt-3 max-h-44 space-y-2 overflow-y-auto pr-1">
                      {flatTopics.map((topic) => {
                        const checked = Boolean(checkedTopicIds[topic.id]);
                        return (
                          <label
                            key={topic.id}
                            className={`flex cursor-pointer items-center gap-3 rounded-xl border px-3 py-2 text-sm transition-colors ${
                              checked
                                ? 'border-[#3B82F6]/50 bg-blue-500/10 text-white'
                                : 'border-white/5 bg-[#0E1117]/70 text-[#CBD5E1] hover:border-white/15'
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() =>
                                setCheckedTopicIds((prev) => ({
                                  ...prev,
                                  [topic.id]: !prev[topic.id],
                                }))
                              }
                              className="sr-only"
                            />
                            <span
                              className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-md border transition-colors ${
                                checked
                                  ? 'border-[#3B82F6] bg-[#3B82F6] text-white'
                                  : 'border-white/25 bg-[#0E1117]'
                              }`}
                            >
                              {checked && <Check className="h-3 w-3 stroke-[3]" />}
                            </span>
                            <span className="truncate text-xs font-medium sm:text-sm">
                              {topic.code ? `${topic.code}. ` : ''}
                              {topic.title}
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                </>
              )}

              {/* Bottom Action Buttons */}
              <div className="mt-5 flex items-center gap-3">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => setStep(1)}
                  className="w-1/3 rounded-xl border border-white/10 bg-[#0E1117] py-2.5 text-sm font-bold text-[#F8FAFC] transition-colors hover:bg-white/5 disabled:opacity-50"
                >
                  Quay lại
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => void handleCreateCourseAndRoadmap()}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#3B82F6] py-2.5 text-sm font-bold text-white transition-colors hover:bg-blue-500 disabled:opacity-50"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Đang xử lý...</span>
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
