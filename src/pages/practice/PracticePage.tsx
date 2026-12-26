import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Eye,
  EyeOff,
  FileText,
  Loader2,
  PenTool,
  Plus,
  RotateCcw,
  Sparkles,
  XCircle,
  Zap,
} from 'lucide-react';
import type { QuizItem } from '../../types/study';
import type { EssayQuestion } from '../../data/miuCourses';
import {
  fetchLiveUserBundle,
  recordPracticeActivityInSupabase,
  SUPABASE_DATA_UPDATED_EVENT,
} from '../../services/supabaseData';
import {
  buildExamsForCourse,
  generateAiEssayExam,
  generateAiMcqExam,
  type PracticeCourseOption,
  type PracticeDifficulty,
} from '../../services/practiceGenerator';
import { MathText } from '../../components/MathText';

type PracticeMode = 'hub' | 'quick-quiz' | 'exam-bank' | 'ai-mcq' | 'ai-essay';

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

interface ActiveQuizSession {
  title: string;
  aiGenerated?: boolean;
  durationSeconds?: number;
  questions: QuizItem[];
}

export function PracticePage() {
  const [courses, setCourses] = useState<PracticeCourseOption[]>([]);
  const [loadingCourses, setLoadingCourses] = useState(true);
  const [activeCourseId, setActiveCourseId] = useState<string>('');
  const [mode, setMode] = useState<PracticeMode>('hub');

  // Active MCQ Runner state
  const [quizSession, setQuizSession] = useState<ActiveQuizSession | null>(null);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);

  // Config states for AI MCQ & AI Essay
  const [selectedChapterIds, setSelectedChapterIds] = useState<string[]>([]);
  const [difficulty, setDifficulty] = useState<PracticeDifficulty>('medium');
  const [generating, setGenerating] = useState(false);
  const [genError, setGenError] = useState<string | null>(null);

  // Active Essay Runner state
  const [essaySession, setEssaySession] = useState<{
    title: string;
    aiGenerated: boolean;
    essays: EssayQuestion[];
  } | null>(null);
  const [essayDrafts, setEssayDrafts] = useState<Record<string, string>>({});
  const [revealedSolutions, setRevealedSolutions] = useState<
    Record<string, boolean>
  >({});

  useEffect(() => {
    let active = true;
    const loadFromSupabase = async () => {
      const bundle = await fetchLiveUserBundle();
      if (!active) return;

      if (!bundle || bundle.courses.length === 0) {
        setCourses([]);
        setLoadingCourses(false);
        return;
      }

      const mapped: PracticeCourseOption[] = bundle.courses.map((c) => {
        const topics = bundle.topics.filter((t) => t.course_id === c.id);
        const chapterMap = new Map<
          string,
          { id: string; title: string; order: number; topicCount: number }
        >();
        for (const t of topics) {
          const entry = chapterMap.get(t.chapter_id) ?? {
            id: t.chapter_id,
            title: t.chapter_title,
            order: t.chapter_order,
            topicCount: 0,
          };
          entry.topicCount += 1;
          chapterMap.set(t.chapter_id, entry);
        }
        const chapters = Array.from(chapterMap.values())
          .sort((a, b) => a.order - b.order)
          .map(({ id, title, topicCount }) => ({ id, title, topicCount }));

        return {
          id: c.id,
          title: c.title,
          symbol:
            c.symbol ||
            (c.title.toLowerCase().includes('đại số') ? 'Σ' : '∫'),
          chapters,
        };
      });

      setCourses(mapped);
      setActiveCourseId((prev) =>
        mapped.some((c) => c.id === prev) ? prev : mapped[0].id
      );
      setLoadingCourses(false);
    };

    void loadFromSupabase();
    window.addEventListener(SUPABASE_DATA_UPDATED_EVENT, loadFromSupabase);
    return () => {
      active = false;
      window.removeEventListener(SUPABASE_DATA_UPDATED_EVENT, loadFromSupabase);
    };
  }, []);

  const activeCourse = useMemo(
    () => courses.find((c) => c.id === activeCourseId) ?? courses[0] ?? null,
    [courses, activeCourseId]
  );

  const subjectExams = useMemo(
    () => (activeCourse ? buildExamsForCourse(activeCourse) : []),
    [activeCourse]
  );

  const handleSwitchCourse = (nextId: string) => {
    setActiveCourseId(nextId);
    setMode('hub');
    setQuizSession(null);
    setEssaySession(null);
    setSelectedChapterIds([]);
    setSubmitted(false);
    setSecondsLeft(null);
    setGenError(null);
  };

  useEffect(() => {
    if (secondsLeft === null || submitted || !quizSession) return;
    if (secondsLeft <= 0) {
      handleSubmitQuiz();
      return;
    }
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev !== null && prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [secondsLeft, submitted, quizSession]);

  const startQuizSession = (session: ActiveQuizSession) => {
    setQuizSession(session);
    setCurrentIdx(0);
    setAnswers({});
    setSubmitted(false);
    setSecondsLeft(session.durationSeconds ?? null);
  };

  const handleSubmitQuiz = () => {
    if (!quizSession || submitted) return;
    setSubmitted(true);
    const total = quizSession.questions.length;
    const correct = quizSession.questions.filter(
      (q) => answers[q.id] === q.correctIndex
    ).length;
    const pct = total > 0 ? Math.round((correct / total) * 100) : 0;
    void recordPracticeActivityInSupabase({
      courseId: activeCourse?.id,
      examTitle: quizSession.title,
      scorePercent: pct,
      minutesSpent: Math.max(10, total * 2),
    });
  };

  const handleBackToHub = () => {
    setMode('hub');
    setQuizSession(null);
    setEssaySession(null);
    setSubmitted(false);
    setSecondsLeft(null);
    setGenError(null);
  };

  const toggleChapter = (chId: string) => {
    setSelectedChapterIds((prev) =>
      prev.includes(chId) ? prev.filter((id) => id !== chId) : [...prev, chId]
    );
  };

  const getSelectedChapterTitles = (): string[] => {
    if (!activeCourse) return [];
    if (selectedChapterIds.length === 0) {
      return activeCourse.chapters.map((c) => c.title);
    }
    return activeCourse.chapters
      .filter((c) => selectedChapterIds.includes(c.id))
      .map((c) => c.title);
  };

  const handleStartQuickQuiz = async (count: 5 | 10) => {
    if (!activeCourse) return;
    setGenError(null);
    setGenerating(true);
    const res = await generateAiMcqExam({
      courseTitle: activeCourse.title,
      chapterTitles: activeCourse.chapters.map((c) => c.title),
      difficulty: 'medium',
      count,
      labelPrefix: `Quiz nhanh ${count} câu`,
    });
    setGenerating(false);
    if (res.questions.length === 0) {
      setGenError('Không thể sinh câu hỏi lúc này. Vui lòng thử lại.');
      return;
    }
    startQuizSession({
      title: res.title,
      aiGenerated: res.aiGenerated,
      questions: res.questions,
    });
  };

  const handleStartBankExam = async (examIdx: number) => {
    if (!activeCourse) return;
    const exam = subjectExams[examIdx];
    if (!exam) return;
    setGenError(null);
    setGenerating(true);
    const res = await generateAiMcqExam({
      courseTitle: activeCourse.title,
      chapterTitles: exam.chapterTitles,
      difficulty: exam.tag === 'Cuối kỳ' ? 'hard' : 'medium',
      count: exam.questionCount,
      labelPrefix: exam.tag,
    });
    setGenerating(false);
    if (res.questions.length === 0) {
      setGenError('Không thể tải đề thi lúc này. Vui lòng thử lại.');
      return;
    }
    startQuizSession({
      title: exam.title,
      aiGenerated: res.aiGenerated,
      durationSeconds: exam.durationMinutes * 60,
      questions: res.questions,
    });
  };

  const handleGenerateAiMcq = async () => {
    if (!activeCourse) return;
    setGenError(null);
    setGenerating(true);
    const res = await generateAiMcqExam({
      courseTitle: activeCourse.title,
      chapterTitles: getSelectedChapterTitles(),
      difficulty,
      count: 6,
    });
    setGenerating(false);
    if (res.questions.length === 0) {
      setGenError('Không thể sinh đề trắc nghiệm AI lúc này.');
      return;
    }
    startQuizSession({
      title: res.title,
      aiGenerated: res.aiGenerated,
      questions: res.questions,
    });
  };

  const handleGenerateAiEssay = async () => {
    if (!activeCourse) return;
    setGenError(null);
    setGenerating(true);
    const res = await generateAiEssayExam({
      courseTitle: activeCourse.title,
      chapterTitles: getSelectedChapterTitles(),
    });
    setGenerating(false);
    if (res.essays.length === 0) {
      setGenError('Không thể sinh đề tự luận AI lúc này.');
      return;
    }
    setEssaySession({
      title: res.title,
      aiGenerated: res.aiGenerated,
      essays: res.essays,
    });
    setEssayDrafts({});
    setRevealedSolutions({});
  };

  const formatClock = (totalSec: number): string => {
    const m = Math.floor(totalSec / 60);
    const s = totalSec % 60;
    return `${String(m).padStart(2, '0')} : ${String(s).padStart(2, '0')}`;
  };

  if (loadingCourses) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center gap-2 text-sm text-[#94A3B8]">
        <Loader2 className="h-4 w-4 animate-spin text-[#3B82F6]" />
        <span>Đang tải danh sách môn học từ Supabase...</span>
      </div>
    );
  }

  if (!activeCourse) {
    return (
      <div className="flex min-h-[65vh] flex-col items-center justify-center rounded-3xl border border-dashed border-white/15 bg-[#1B202C]/50 p-10 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#3B82F6]/15 text-[#60A5FA]">
          <ClipboardCheck className="h-7 w-7" />
        </div>
        <h1 className="mt-4 text-xl font-extrabold text-white">
          Chưa có môn học nào để luyện tập
        </h1>
        <p className="mt-2 max-w-md text-sm text-[#94A3B8]">
          Hãy thêm môn học trên trang Các môn học để mở khóa Quiz nhanh, Đề mẫu
          và Đề Trắc nghiệm / Tự luận AI theo đúng chương của bạn.
        </p>
        <Link
          to="/courses"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#3B82F6] px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-blue-500"
        >
          <Plus className="h-4 w-4" />
          <span>Đi tới Các môn học</span>
        </Link>
      </div>
    );
  }

  // Active MCQ Quiz / Exam Runner
  if (quizSession) {
    const totalQ = quizSession.questions.length;
    const currentQ = quizSession.questions[currentIdx];
    const correctCount = quizSession.questions.filter(
      (q) => answers[q.id] === q.correctIndex
    ).length;
    const scorePct = totalQ > 0 ? Math.round((correctCount / totalQ) * 100) : 0;

    return (
      <div className="mx-auto max-w-3xl">
        <button
          type="button"
          onClick={handleBackToHub}
          className="mb-4 inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-[#1B202C] px-3.5 py-2 text-xs font-bold text-[#CBD5E1] hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Quay lại phòng Ôn tập</span>
        </button>

        <div className="rounded-3xl border border-white/10 bg-[#1B202C] p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-[#9B6BFF]/20 px-3.5 py-1 text-xs font-bold text-[#C4B5FD]">
                {quizSession.title}
              </span>
              {quizSession.aiGenerated && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#9B6BFF] px-2.5 py-1 text-[11px] font-bold text-white">
                  <Sparkles className="h-3 w-3" />
                  <span>Gemini AI · Live</span>
                </span>
              )}
            </div>

            {secondsLeft !== null && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F45D32]/40 bg-[#F45D32]/15 px-3.5 py-1 text-xs font-extrabold text-[#FF8A65] tabular-nums">
                <Clock className="h-3.5 w-3.5" />
                <span>{formatClock(secondsLeft)}</span>
              </span>
            )}
          </div>

          {!submitted ? (
            <>
              <div className="mt-5 flex items-center justify-between text-xs font-bold">
                <span className="text-white">
                  Câu {currentIdx + 1} / {totalQ}
                </span>
                <span className="text-[#94A3B8]">
                  Đã chọn {Object.keys(answers).length}/{totalQ} câu · Ngưỡng
                  đạt ≥ 80%
                </span>
              </div>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-[#3B82F6] transition-all duration-300"
                  style={{ width: `${((currentIdx + 1) / totalQ) * 100}%` }}
                />
              </div>

              <div className="mt-5 rounded-2xl border border-white/5 bg-[#0E1117] p-5">
                <p className="text-xs font-bold text-[#60A5FA]">
                  Môn: {activeCourse.title}
                </p>
                <p className="mt-2 text-lg font-extrabold text-white">
                  <MathText text={currentQ.question} />
                </p>
              </div>

              <div className="mt-4 space-y-2.5">
                {currentQ.options.map((opt, idx) => {
                  const isSelected = answers[currentQ.id] === idx;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() =>
                        setAnswers((prev) => ({ ...prev, [currentQ.id]: idx }))
                      }
                      className={`flex w-full items-center gap-3.5 rounded-2xl border px-4 py-3.5 text-left text-sm font-semibold transition-all ${
                        isSelected
                          ? 'border-[#3B82F6] bg-[#3B82F6]/15 text-white'
                          : 'border-white/10 bg-[#0E1117] text-[#E2E8F0] hover:border-white/25'
                      }`}
                    >
                      <span
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-extrabold ${
                          isSelected
                            ? 'bg-[#3B82F6] text-white'
                            : 'bg-white/10 text-[#94A3B8]'
                        }`}
                      >
                        {OPTION_LETTERS[idx]}
                      </span>
                      <MathText text={opt} />
                    </button>
                  );
                })}
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  disabled={currentIdx === 0}
                  onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-[#0E1117] px-4 py-2.5 text-sm font-bold text-[#CBD5E1] hover:text-white disabled:opacity-40"
                >
                  <ArrowLeft className="h-4 w-4" />
                  <span>Câu trước</span>
                </button>

                <div className="flex items-center gap-2.5">
                  {currentIdx < totalQ - 1 ? (
                    <button
                      type="button"
                      onClick={() =>
                        setCurrentIdx((i) => Math.min(totalQ - 1, i + 1))
                      }
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#3B82F6] px-5 py-2.5 text-sm font-bold text-white hover:bg-blue-500"
                    >
                      <span>Câu tiếp</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleSubmitQuiz}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#2EC492] px-5 py-2.5 text-sm font-extrabold text-[#0E1117] hover:bg-[#26B082]"
                    >
                      <span>Nộp bài & Xem đánh giá</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
            </>
          ) : (
            <div className="mt-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-[#0E1117] p-5">
                <div>
                  <p className="text-xs font-bold text-[#94A3B8] uppercase">
                    Kết quả bài làm (đã lưu vào lịch sử Supabase)
                  </p>
                  <p className="mt-1 text-3xl font-extrabold text-white">
                    {correctCount} / {totalQ}{' '}
                    <span
                      className={`text-xl ${
                        scorePct >= 80 ? 'text-[#2EC492]' : 'text-[#FCD34D]'
                      }`}
                    >
                      ({scorePct}%)
                    </span>
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => startQuizSession(quizSession)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-[#1B202C] px-4 py-2.5 text-xs font-bold text-white hover:bg-white/10"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Làm lại</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleBackToHub}
                    className="rounded-xl bg-[#3B82F6] px-4 py-2.5 text-xs font-bold text-white hover:bg-blue-500"
                  >
                    Chọn đề khác
                  </button>
                </div>
              </div>

              <div className="space-y-3">
                {quizSession.questions.map((q, idx) => {
                  const chosen = answers[q.id];
                  const isCorrect = chosen === q.correctIndex;
                  return (
                    <div
                      key={q.id}
                      className="rounded-2xl border border-white/10 bg-[#0E1117] p-4"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <p className="text-sm font-bold text-white">
                          Câu {idx + 1}: <MathText text={q.question} />
                        </p>
                        {isCorrect ? (
                          <CheckCircle2 className="h-5 w-5 shrink-0 text-[#2EC492]" />
                        ) : (
                          <XCircle className="h-5 w-5 shrink-0 text-[#F45D32]" />
                        )}
                      </div>
                      <p className="mt-2 text-xs text-[#94A3B8]">
                        Bạn chọn:{' '}
                        <strong
                          className={
                            isCorrect ? 'text-[#2EC492]' : 'text-[#F45D32]'
                          }
                        >
                          {chosen !== undefined ? (
                            <MathText text={q.options[chosen]} />
                          ) : (
                            'Chưa chọn'
                          )}
                        </strong>{' '}
                        · Đáp án đúng:{' '}
                        <strong className="text-[#2EC492]">
                          <MathText text={q.options[q.correctIndex]} />
                        </strong>
                      </p>
                      <p className="mt-2 rounded-xl bg-[#1B202C] px-3 py-2 text-xs text-[#CBD5E1]">
                        <MathText text={q.explanation} />
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Active Essay Runner
  if (essaySession) {
    return (
      <div className="mx-auto max-w-4xl space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleBackToHub}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-[#1B202C] px-3.5 py-2 text-xs font-bold text-[#CBD5E1] hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Quay lại phòng Ôn tập</span>
          </button>

          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#9B6BFF] px-3 py-1 text-xs font-bold text-white">
            <Sparkles className="h-3.5 w-3.5" />
            <span>
              {essaySession.aiGenerated
                ? 'Gemini AI · Tự luận chuẩn thi'
                : 'Tự luận chuẩn thi'}
            </span>
          </span>
        </div>

        <div className="rounded-3xl border border-white/10 bg-[#1B202C] p-6">
          <h1 className="text-2xl font-extrabold text-white">
            {essaySession.title}
          </h1>
          <p className="mt-1 text-sm text-[#94A3B8]">
            Ghi nhanh hướng giải vào khung nháp rồi mở lời giải chi tiết & thang
            điểm để tự đối chiếu.
          </p>
        </div>

        {essaySession.essays.map((essay, idx) => {
          const isOpen = Boolean(revealedSolutions[essay.id]);
          return (
            <div
              key={essay.id}
              className="rounded-3xl border border-white/10 bg-[#1B202C] p-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="rounded-full bg-[#FCD34D]/15 px-3 py-1 text-xs font-bold text-[#FCD34D]">
                  Bài {idx + 1} · {essay.points} điểm
                </span>
                <span className="text-xs font-semibold text-[#94A3B8]">
                  {essay.chapterTitle}
                </span>
              </div>

              <h2 className="mt-3 text-lg font-extrabold text-white">
                {essay.title}
              </h2>
              <p className="mt-2 rounded-2xl border border-white/10 bg-[#0E1117] p-4 text-sm font-semibold text-[#F8FAFC]">
                <MathText text={essay.prompt} />
              </p>

              <div className="mt-4">
                <label className="text-xs font-bold text-[#94A3B8]">
                  Khung nháp / Hướng giải của bạn
                </label>
                <textarea
                  rows={4}
                  value={essayDrafts[essay.id] ?? ''}
                  onChange={(e) =>
                    setEssayDrafts((prev) => ({
                      ...prev,
                      [essay.id]: e.target.value,
                    }))
                  }
                  placeholder="Viết các bước biến đổi chính hoặc kết quả nháp để tự chấm..."
                  className="mt-1.5 w-full rounded-2xl border border-white/10 bg-[#0E1117] p-3.5 text-sm text-white placeholder-[#64748B] focus:border-[#3B82F6] focus:outline-none"
                />
              </div>

              <div className="mt-4 flex justify-end">
                <button
                  type="button"
                  onClick={() =>
                    setRevealedSolutions((prev) => ({
                      ...prev,
                      [essay.id]: !prev[essay.id],
                    }))
                  }
                  className="inline-flex items-center gap-2 rounded-xl bg-[#3B82F6] px-4 py-2.5 text-xs font-bold text-white transition-colors hover:bg-blue-500"
                >
                  {isOpen ? (
                    <>
                      <EyeOff className="h-4 w-4" />
                      <span>Ẩn lời giải</span>
                    </>
                  ) : (
                    <>
                      <Eye className="h-4 w-4" />
                      <span>Xem lời giải chi tiết & Thang điểm</span>
                    </>
                  )}
                </button>
              </div>

              {isOpen && (
                <div className="mt-4 grid grid-cols-1 gap-4 rounded-2xl border border-[#2EC492]/30 bg-[#0E1117] p-4 md:grid-cols-12">
                  <div className="md:col-span-7">
                    <p className="text-xs font-extrabold text-[#2EC492] uppercase">
                      Lời giải chi tiết
                    </p>
                    <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-[#E2E8F0]">
                      {essay.solutionSteps.map((st, i) => (
                        <li key={i}>
                          <MathText text={st} />
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="border-t border-white/10 pt-3 md:col-span-5 md:border-t-0 md:border-l md:pt-0 md:pl-4">
                    <p className="text-xs font-extrabold text-[#FCD34D] uppercase">
                      Thang điểm chuẩn
                    </p>
                    <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-[#CBD5E1]">
                      {essay.rubric.map((r, i) => (
                        <li key={i}>• {r}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header + Real Supabase Course Switcher */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Phòng Ôn tập & Luyện đề
          </h1>
          <p className="mt-2 text-sm text-[#94A3B8] sm:text-base">
            Đồng bộ trực tiếp theo các môn học và chương của bạn trên Supabase.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 rounded-2xl border border-white/10 bg-[#1B202C] p-1.5">
          {courses.map((c) => {
            const isSelected = c.id === activeCourse.id;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => handleSwitchCourse(c.id)}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition-colors ${
                  isSelected
                    ? 'bg-[#3B82F6] text-white'
                    : 'text-[#94A3B8] hover:text-white'
                }`}
              >
                <span>{c.symbol}</span>
                <span>{c.title}</span>
              </button>
            );
          })}
        </div>
      </div>

      {generating && (
        <div className="flex items-center gap-2.5 rounded-2xl border border-[#9B6BFF]/35 bg-[#9B6BFF]/10 px-4 py-3 text-sm font-bold text-[#C4B5FD]">
          <Loader2 className="h-4 w-4 animate-spin text-[#9B6BFF]" />
          <span>
            Gemini AI đang sinh bộ câu hỏi chuẩn LaTeX cho môn{' '}
            {activeCourse.title}...
          </span>
        </div>
      )}

      {genError && (
        <div className="rounded-2xl border border-[#F45D32]/35 bg-[#F45D32]/10 px-4 py-3 text-sm font-bold text-[#FF8A65]">
          {genError}
        </div>
      )}

      {/* 4 Bento Mode Cards */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {/* Mode 1: Làm Quiz nhanh */}
        <div
          className={`flex flex-col justify-between rounded-3xl border p-6 transition-all ${
            mode === 'quick-quiz'
              ? 'border-[#3B82F6] bg-[#1E2B47]'
              : 'border-white/10 bg-[#1B202C] hover:border-[#3B82F6]/50'
          }`}
        >
          <div>
            <div className="flex items-center justify-between">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#4A78FF]/20 text-[#60A5FA]">
                <Zap className="h-5 w-5" />
              </span>
              <span className="rounded-full bg-[#3B82F6]/15 px-3 py-1 text-xs font-bold text-[#60A5FA]">
                Gemini AI · Live
              </span>
            </div>
            <h2 className="mt-4 text-xl font-extrabold text-white">
              1. Làm Quiz nhanh
            </h2>
            <p className="mt-1.5 text-sm text-[#94A3B8]">
              Kiểm tra nhanh kiến thức {activeCourse.title} với 5 hoặc 10 câu
              trắc nghiệm sinh trực tiếp bằng AI, chấm điểm và giải thích ngay.
            </p>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              disabled={generating}
              onClick={() => void handleStartQuickQuiz(5)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#3B82F6] px-4 py-2.5 text-xs font-bold text-white hover:bg-blue-500 disabled:opacity-50"
            >
              <span>Làm 5 câu</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              disabled={generating}
              onClick={() => void handleStartQuickQuiz(10)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-[#0E1117] px-4 py-2.5 text-xs font-bold text-white hover:border-[#3B82F6] disabled:opacity-50"
            >
              <span>Làm 10 câu</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Mode 2: Làm đề Giữa kỳ / Cuối kỳ */}
        <div
          className={`flex flex-col justify-between rounded-3xl border p-6 transition-all ${
            mode === 'exam-bank'
              ? 'border-[#2EC492] bg-[#162726]'
              : 'border-white/10 bg-[#1B202C] hover:border-[#2EC492]/50'
          }`}
        >
          <div>
            <div className="flex items-center justify-between">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#2EC492]/20 text-[#2EC492]">
                <ClipboardCheck className="h-5 w-5" />
              </span>
              <span className="rounded-full bg-[#2EC492]/15 px-3 py-1 text-xs font-bold text-[#2EC492]">
                Có đồng hồ đếm ngược
              </span>
            </div>
            <h2 className="mt-4 text-xl font-extrabold text-white">
              2. Đề thi Giữa kỳ & Cuối kỳ
            </h2>
            <p className="mt-1.5 text-sm text-[#94A3B8]">
              Bám sát đúng {activeCourse.chapters.length} chương hiện có của môn{' '}
              {activeCourse.title}.
            </p>

            <div className="mt-4 space-y-2">
              {subjectExams.map((exam, idx) => (
                <button
                  key={exam.id}
                  type="button"
                  disabled={generating}
                  onClick={() => void handleStartBankExam(idx)}
                  className="flex w-full items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#0E1117] px-4 py-3 text-left transition-colors hover:border-[#2EC492] disabled:opacity-50"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-white">
                      {exam.title}
                    </p>
                    <p className="text-xs text-[#94A3B8]">
                      {exam.questionCount} câu · {exam.durationMinutes} phút
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full bg-[#2EC492]/15 px-2.5 py-1 text-[11px] font-bold text-[#2EC492]">
                    {exam.tag}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Mode 3: Tạo đề Trắc nghiệm AI */}
        <div
          className={`flex flex-col justify-between rounded-3xl border p-6 transition-all ${
            mode === 'ai-mcq'
              ? 'border-[#9B6BFF] bg-[#211C35]'
              : 'border-white/10 bg-[#1B202C] hover:border-[#9B6BFF]/50'
          }`}
        >
          <div>
            <div className="flex items-center justify-between">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#9B6BFF]/20 text-[#C4B5FD]">
                <Sparkles className="h-5 w-5" />
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#9B6BFF] px-3 py-1 text-xs font-bold text-white">
                <Sparkles className="h-3 w-3" />
                <span>AI-generated</span>
              </span>
            </div>
            <h2 className="mt-4 text-xl font-extrabold text-white">
              3. Tạo đề Trắc nghiệm (AI)
            </h2>
            <p className="mt-1.5 text-sm text-[#94A3B8]">
              Chọn đúng các chương bạn muốn ôn và độ khó để Gemini AI sinh đề
              trắc nghiệm cá nhân hóa.
            </p>
          </div>

          <div className="mt-5">
            <button
              type="button"
              onClick={() =>
                setMode((m) => (m === 'ai-mcq' ? 'hub' : 'ai-mcq'))
              }
              className="inline-flex items-center gap-2 rounded-xl bg-[#9B6BFF] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#8B5CF6]"
            >
              <span>
                {mode === 'ai-mcq' ? 'Đóng cấu hình' : 'Tùy chỉnh & Sinh đề'}
              </span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Mode 4: Tạo đề Tự luận AI */}
        <div
          className={`flex flex-col justify-between rounded-3xl border p-6 transition-all ${
            mode === 'ai-essay'
              ? 'border-[#FCD34D] bg-[#262317]'
              : 'border-white/10 bg-[#1B202C] hover:border-[#FCD34D]/50'
          }`}
        >
          <div>
            <div className="flex items-center justify-between">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#FCD34D]/20 text-[#FCD34D]">
                <PenTool className="h-5 w-5" />
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#9B6BFF] px-3 py-1 text-xs font-bold text-white">
                <Sparkles className="h-3 w-3" />
                <span>AI-generated</span>
              </span>
            </div>
            <h2 className="mt-4 text-xl font-extrabold text-white">
              4. Tạo đề Tự luận (AI)
            </h2>
            <p className="mt-1.5 text-sm text-[#94A3B8]">
              Sinh bài tập tự luận chuẩn dạng thi đại học theo đúng chương đã
              chọn, có khung nháp và lời giải chi tiết kèm thang điểm.
            </p>
          </div>

          <div className="mt-5">
            <button
              type="button"
              onClick={() =>
                setMode((m) => (m === 'ai-essay' ? 'hub' : 'ai-essay'))
              }
              className="inline-flex items-center gap-2 rounded-xl bg-[#FCD34D] px-4 py-2.5 text-xs font-extrabold text-[#111827] hover:bg-[#FBBF24]"
            >
              <span>
                {mode === 'ai-essay'
                  ? 'Đóng cấu hình'
                  : 'Chọn chương & Sinh đề'}
              </span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Chapter & Difficulty Config Panel */}
      {(mode === 'ai-mcq' || mode === 'ai-essay') && (
        <div className="rounded-3xl border border-white/10 bg-[#1B202C] p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              {mode === 'ai-mcq' ? (
                <BookOpen className="h-5 w-5 text-[#9B6BFF]" />
              ) : (
                <FileText className="h-5 w-5 text-[#FCD34D]" />
              )}
              <h3 className="text-lg font-extrabold text-white">
                {mode === 'ai-mcq'
                  ? `Cấu hình đề Trắc nghiệm AI · ${activeCourse.title}`
                  : `Cấu hình đề Tự luận AI · ${activeCourse.title}`}
              </h3>
            </div>
            <span className="text-xs text-[#94A3B8]">
              Để trống = chọn tất cả {activeCourse.chapters.length} chương
            </span>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {activeCourse.chapters.map((ch) => {
              const checked = selectedChapterIds.includes(ch.id);
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => toggleChapter(ch.id)}
                  className={`flex items-center justify-between gap-2 rounded-2xl border px-4 py-3 text-left text-xs font-bold transition-colors ${
                    checked
                      ? 'border-[#3B82F6] bg-[#3B82F6]/15 text-white'
                      : 'border-white/10 bg-[#0E1117] text-[#CBD5E1] hover:border-white/25'
                  }`}
                >
                  <span className="truncate">{ch.title}</span>
                  <span className="shrink-0 text-[11px] text-[#94A3B8]">
                    {ch.topicCount} chủ đề
                  </span>
                </button>
              );
            })}
          </div>

          {mode === 'ai-mcq' && (
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-[#94A3B8]">Độ khó:</span>
              {(
                [
                  { id: 'basic', label: 'Cơ bản' },
                  { id: 'medium', label: 'Trung bình' },
                  { id: 'hard', label: 'Nâng cao' },
                ] as const
              ).map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => setDifficulty(d.id)}
                  className={`rounded-xl px-3.5 py-1.5 text-xs font-bold transition-colors ${
                    difficulty === d.id
                      ? 'bg-[#9B6BFF] text-white'
                      : 'border border-white/10 bg-[#0E1117] text-[#94A3B8] hover:text-white'
                  }`}
                >
                  {d.label}
                </button>
              ))}
            </div>
          )}

          <div className="mt-5 flex justify-end">
            <button
              type="button"
              disabled={generating}
              onClick={() =>
                mode === 'ai-mcq'
                  ? void handleGenerateAiMcq()
                  : void handleGenerateAiEssay()
              }
              className="inline-flex items-center gap-2 rounded-xl bg-[#3B82F6] px-5 py-2.5 text-sm font-bold text-white hover:bg-blue-500 disabled:opacity-50"
            >
              {generating ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="h-4 w-4" />
              )}
              <span>
                {generating ? 'Đang sinh đề bằng AI...' : 'Sinh đề & Bắt đầu làm'}
              </span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default PracticePage;
