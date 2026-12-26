import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  FileText,
  Lightbulb,
  Loader2,
  RefreshCw,
  Sparkles,
  XCircle,
} from 'lucide-react';
import type { QuizItem } from '../../types/study';
import {
  MIU_COURSES,
  type RichTopic,
  type WorkedExample,
} from '../../data/miuCourses';
import {
  fetchLiveTopicContent,
  generateLiveTopicQuickChecks,
} from '../../services/aiBridge';
import {
  completeTopicInSupabase,
  fetchTopicWithCourseFromSupabase,
  saveTopicCachedSummary,
  type DbCourseRow,
  type DbRoadmapTopicRow,
} from '../../services/supabaseData';
import { MathBlock, MathText } from '../../components/MathText';

const STEP_LABELS = [
  { index: 0, label: '1. Kiến thức trọng tâm' },
  { index: 1, label: '2. Ví dụ minh họa' },
  { index: 2, label: '3. Ghi nhớ nhanh' },
] as const;

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

interface CachedTopicContent {
  summary: string;
  keyPoints: string[];
  formulas: string[];
  example: WorkedExample;
  citations: string[];
  quickChecks?: QuizItem[];
}

function findMatchingRichTopic(
  syllabusKey: string | null,
  title: string
): RichTopic | null {
  const allRichTopics = MIU_COURSES.flatMap((c) =>
    c.chapters.flatMap((ch) => ch.topics)
  );
  if (syllabusKey) {
    const byKey = allRichTopics.find((t) => t.id === syllabusKey);
    if (byKey) return byKey;
  }
  const normalizedTitle = title.trim().toLowerCase();
  return (
    allRichTopics.find(
      (t) =>
        t.title.trim().toLowerCase() === normalizedTitle ||
        normalizedTitle.includes(t.title.trim().toLowerCase()) ||
        t.title.trim().toLowerCase().includes(normalizedTitle)
    ) ?? null
  );
}

function buildTopicSeed(
  dbCourse: DbCourseRow,
  dbTopic: DbRoadmapTopicRow
): RichTopic {
  const matched = findMatchingRichTopic(dbTopic.syllabus_topic_key, dbTopic.title);
  if (matched) {
    return {
      ...matched,
      id: dbTopic.id,
      chapterId: dbTopic.chapter_id,
      chapterTitle: dbTopic.chapter_title,
      title: dbTopic.title,
      estimatedMinutes: dbTopic.estimated_minutes,
    };
  }

  return {
    id: dbTopic.id,
    courseId: dbCourse.title.toLowerCase().includes('đại số')
      ? 'linear-algebra'
      : 'calculus-1',
    chapterId: dbTopic.chapter_id,
    chapterTitle: dbTopic.chapter_title,
    title: dbTopic.title,
    estimatedMinutes: dbTopic.estimated_minutes || 40,
    prerequisites: ['Kiến thức các bài trước trong chương'],
    summary: `Nội dung trọng tâm cho chủ đề "${dbTopic.title}" thuộc ${dbTopic.chapter_title} (${dbCourse.title}).`,
    keyPoints: [
      `Nắm vững định nghĩa và tính chất cốt lõi của ${dbTopic.title}.`,
      'Áp dụng công thức chuẩn để giải các dạng bài tập thường gặp trong đề thi.',
    ],
    formulas: [],
    example: {
      problem: `Ví dụ vận dụng cho chủ đề "${dbTopic.title}".`,
      steps: [
        'Đang tổng hợp các bước giải chi tiết từ tài liệu và AI...',
      ],
      answer: 'Xem chi tiết phía trên',
    },
    sourceCitation: `${dbCourse.title} · ${dbTopic.chapter_title}`,
    quickChecks: [],
    quizzes: [],
  };
}

export function LearnPage() {
  const { courseId, topicId } = useParams<{
    courseId: string;
    topicId: string;
  }>();
  const navigate = useNavigate();

  const [loadingPage, setLoadingPage] = useState(true);
  const [dbCourse, setDbCourse] = useState<DbCourseRow | null>(null);
  const [dbTopic, setDbTopic] = useState<DbRoadmapTopicRow | null>(null);
  const [chapterTopics, setChapterTopics] = useState<DbRoadmapTopicRow[]>([]);
  const [allCourseTopics, setAllCourseTopics] = useState<DbRoadmapTopicRow[]>([]);

  const [step, setStep] = useState<0 | 1 | 2>(0);
  const [quickAnswers, setQuickAnswers] = useState<Record<string, number>>({});
  const [isCompleted, setIsCompleted] = useState(false);
  const [justCompleted, setJustCompleted] = useState(false);

  const [liveSummary, setLiveSummary] = useState<string>('');
  const [liveKeyPoints, setLiveKeyPoints] = useState<string[]>([]);
  const [liveFormulas, setLiveFormulas] = useState<string[]>([]);
  const [liveExample, setLiveExample] = useState<WorkedExample | null>(null);
  const [liveCitations, setLiveCitations] = useState<string[]>([]);
  const [liveQuickChecks, setLiveQuickChecks] = useState<QuizItem[]>([]);
  const [prerequisites, setPrerequisites] = useState<string[]>([]);
  const [contentSource, setContentSource] = useState<
    'supabase-cache' | 'backend-rag' | 'gemini-live' | 'curriculum'
  >('curriculum');
  const [loadingContent, setLoadingContent] = useState(false);
  const [loadingAiQuiz, setLoadingAiQuiz] = useState(false);

  useEffect(() => {
    if (!courseId || !topicId) return;
    let active = true;

    const loadTopic = async () => {
      setLoadingPage(true);
      setStep(0);
      setQuickAnswers({});
      setJustCompleted(false);

      const result = await fetchTopicWithCourseFromSupabase(courseId, topicId);
      if (!active) return;

      if (!result) {
        setDbCourse(null);
        setDbTopic(null);
        setLoadingPage(false);
        return;
      }

      const { course, topic, chapterTopics: chTopics, allCourseTopics: allTopics } = result;
      setDbCourse(course);
      setDbTopic(topic);
      setChapterTopics(chTopics);
      setAllCourseTopics(allTopics);
      setIsCompleted(topic.status === 'completed');

      const seed = buildTopicSeed(course, topic);
      setPrerequisites(seed.prerequisites);
      setLoadingPage(false);

      // 1. Check Supabase cached_summary first
      const cached = topic.cached_summary as Partial<CachedTopicContent> | null | undefined;
      if (cached && typeof cached.summary === 'string' && cached.summary.trim()) {
        setLiveSummary(cached.summary);
        setLiveKeyPoints(Array.isArray(cached.keyPoints) ? cached.keyPoints : seed.keyPoints);
        setLiveFormulas(Array.isArray(cached.formulas) ? cached.formulas : seed.formulas);
        setLiveExample(cached.example ?? seed.example);
        setLiveCitations(Array.isArray(cached.citations) ? cached.citations : [seed.sourceCitation]);
        setLiveQuickChecks(
          Array.isArray(cached.quickChecks) && cached.quickChecks.length > 0
            ? cached.quickChecks
            : seed.quickChecks
        );
        setContentSource('supabase-cache');
        return;
      }

      // 2. Seed immediate exact-topic baseline, then generate & persist to Supabase cached_summary
      setLiveSummary(seed.summary);
      setLiveKeyPoints(seed.keyPoints);
      setLiveFormulas(seed.formulas);
      setLiveExample(seed.example);
      setLiveCitations([seed.sourceCitation]);
      setLiveQuickChecks(seed.quickChecks);
      setContentSource('curriculum');

      setLoadingContent(true);
      const [contentRes, quizRes] = await Promise.all([
        fetchLiveTopicContent(course.title, seed),
        seed.quickChecks.length > 0
          ? Promise.resolve({ questions: seed.quickChecks, source: 'mock' as const })
          : generateLiveTopicQuickChecks(course.title, seed),
      ]);
      if (!active) return;

      setLiveSummary(contentRes.summary);
      setLiveKeyPoints(contentRes.keyPoints);
      setLiveFormulas(contentRes.formulas);
      setLiveExample(contentRes.example);
      setLiveCitations(contentRes.citations);
      setLiveQuickChecks(quizRes.questions);
      setContentSource(
        contentRes.source === 'backend-rag'
          ? 'backend-rag'
          : contentRes.source === 'gemini-live'
            ? 'gemini-live'
            : 'curriculum'
      );
      setLoadingContent(false);

      // Persist generated content to Supabase roadmap_topics.cached_summary
      if (contentRes.source !== 'mock') {
        void saveTopicCachedSummary(topic.id, {
          summary: contentRes.summary,
          keyPoints: contentRes.keyPoints,
          formulas: contentRes.formulas,
          example: contentRes.example,
          citations: contentRes.citations,
          quickChecks: quizRes.questions,
        });
      }
    };

    void loadTopic();
    return () => {
      active = false;
    };
  }, [courseId, topicId]);

  if (loadingPage) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center gap-2 text-sm text-[#94A3B8]">
        <Loader2 className="h-4 w-4 animate-spin text-[#3B82F6]" />
        <span>Đang tải đúng bài học từ Supabase...</span>
      </div>
    );
  }

  if (!dbCourse || !dbTopic) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center rounded-3xl border border-white/10 bg-[#1B202C] p-8 text-center">
        <p className="text-base font-bold text-white">
          Không tìm thấy bài học này trên Supabase.
        </p>
        <Link
          to="/roadmap"
          className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#3B82F6] px-4 py-2 text-sm font-bold text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Về lộ trình</span>
        </Link>
      </div>
    );
  }

  const currentIdx = allCourseTopics.findIndex((t) => t.id === dbTopic.id);
  const nextTopic =
    currentIdx >= 0 && currentIdx < allCourseTopics.length - 1
      ? allCourseTopics[currentIdx + 1]
      : null;

  const handleCompleteLesson = async () => {
    await completeTopicInSupabase(
      dbTopic.id,
      dbTopic.estimated_minutes,
      dbCourse.id
    );
    setIsCompleted(true);
    setJustCompleted(true);
    setChapterTopics((prev) =>
      prev.map((t) => (t.id === dbTopic.id ? { ...t, status: 'completed' } : t))
    );
  };

  const handleRegenerateQuickChecks = async () => {
    setLoadingAiQuiz(true);
    const seed = buildTopicSeed(dbCourse, dbTopic);
    const res = await generateLiveTopicQuickChecks(dbCourse.title, {
      ...seed,
      summary: liveSummary || seed.summary,
      formulas: liveFormulas.length > 0 ? liveFormulas : seed.formulas,
    });
    setLiveQuickChecks(res.questions);
    setQuickAnswers({});
    setLoadingAiQuiz(false);
  };

  const answeredQuickCount = liveQuickChecks.filter(
    (q) => quickAnswers[q.id] !== undefined
  ).length;
  const correctQuickCount = liveQuickChecks.filter(
    (q) => quickAnswers[q.id] === q.correctIndex
  ).length;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Left Main Learning Card (8 cols) */}
      <section className="rounded-3xl border border-white/10 bg-[#1B202C] p-6 sm:p-7 lg:col-span-8">
        {/* Top Meta Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            to={`/roadmap?courseId=${encodeURIComponent(dbCourse.id)}`}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-[#0E1117] px-3.5 py-1.5 text-xs font-bold text-[#CBD5E1] transition-colors hover:border-white/25 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Về lộ trình</span>
          </Link>

          <div className="flex flex-wrap items-center gap-2">
            {isCompleted && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#2EC492]/15 px-3 py-1 text-xs font-bold text-[#2EC492]">
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>Đã học</span>
              </span>
            )}
            <span className="inline-flex items-center gap-1 rounded-full bg-[#9B6BFF]/20 px-3 py-1 text-xs font-bold text-[#C4B5FD]">
              {loadingContent ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin text-[#9B6BFF]" />
              ) : (
                <Sparkles className="h-3.5 w-3.5 text-[#9B6BFF]" />
              )}
              <span>
                {loadingContent
                  ? 'Đang tổng hợp bằng AI...'
                  : contentSource === 'supabase-cache'
                    ? 'Supabase · Đã đồng bộ'
                    : contentSource === 'backend-rag'
                      ? 'Backend RAG · Live'
                      : contentSource === 'gemini-live'
                        ? 'Gemini AI · Live'
                        : 'KaTeX · Chuẩn đề cương'}
              </span>
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#0E1117] px-3 py-1 text-xs font-bold text-[#FCD34D] ring-1 ring-white/10">
              <Clock className="h-3.5 w-3.5" />
              <span>{dbTopic.estimated_minutes} phút</span>
            </span>
          </div>
        </div>

        {/* Breadcrumb & Exact Topic Title from Supabase */}
        <p className="mt-5 text-xs font-bold text-[#60A5FA] sm:text-sm">
          {dbCourse.title} · {dbTopic.chapter_title}
        </p>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
          {dbTopic.title}
        </h1>

        {/* Step-by-Step Progress Tabs */}
        <div className="mt-5 grid grid-cols-3 gap-2 rounded-2xl border border-white/5 bg-[#0E1117] p-1.5">
          {STEP_LABELS.map((item) => {
            const isActive = step === item.index;
            const isPast = step > item.index;
            return (
              <button
                key={item.index}
                type="button"
                onClick={() => setStep(item.index)}
                className={`rounded-xl px-3 py-2 text-xs font-bold transition-colors ${
                  isActive
                    ? 'bg-[#3B82F6] text-white'
                    : isPast
                      ? 'bg-[#2EC492]/10 text-[#2EC492]'
                      : 'text-[#94A3B8] hover:text-white'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        {/* STEP 1: Kiến thức trọng tâm */}
        {step === 0 && (
          <div className="mt-5 space-y-4">
            <div className="rounded-2xl border border-white/5 bg-[#0E1117] p-5">
              <h2 className="flex items-center gap-2 text-sm font-extrabold text-[#FCD34D]">
                <BookOpen className="h-4 w-4" />
                <span>Kiến thức cốt lõi</span>
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-[#E2E8F0]">
                <MathText text={liveSummary} />
              </p>
              <ul className="mt-3.5 space-y-2 text-sm leading-relaxed text-[#CBD5E1]">
                {liveKeyPoints.map((pt, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#3B82F6]" />
                    <MathText text={pt} />
                  </li>
                ))}
              </ul>
            </div>

            {liveFormulas.length > 0 && (
              <div className="rounded-2xl border border-[#3B82F6]/40 bg-[#142038] p-5 text-center">
                <p className="text-[11px] font-bold tracking-wider text-[#93C5FD] uppercase">
                  CÔNG THỨC TRỌNG TÂM (LaTeX)
                </p>
                <div className="mt-3 space-y-2 text-white">
                  {liveFormulas.map((formula, idx) => (
                    <MathBlock
                      key={idx}
                      latex={formula}
                      className="text-base sm:text-lg"
                    />
                  ))}
                </div>
              </div>
            )}

            <div className="flex items-center gap-2.5 rounded-2xl border border-[#3B82F6]/25 bg-[#121C2E] px-4 py-3 text-xs font-medium text-[#93C5FD]">
              <FileText className="h-4 w-4 shrink-0 text-[#60A5FA]" />
              <span>
                Nguồn trích dẫn:{' '}
                {liveCitations[0] ?? `${dbCourse.title} · ${dbTopic.chapter_title}`}
              </span>
            </div>
          </div>
        )}

        {/* STEP 2: Ví dụ minh họa */}
        {step === 1 && liveExample && (
          <div className="mt-5 space-y-4">
            <div className="rounded-2xl border border-white/5 bg-[#0E1117] p-5">
              <h2 className="flex items-center gap-2 text-sm font-extrabold text-[#2EC492]">
                <Lightbulb className="h-4 w-4" />
                <span>Ví dụ minh họa</span>
              </h2>
              <div className="mt-3 rounded-xl border border-white/10 bg-[#1B202C] p-4 text-sm font-bold text-white">
                <MathText text={liveExample.problem} />
              </div>

              <div className="mt-4 space-y-3">
                {liveExample.steps.map((s, idx) => (
                  <div
                    key={idx}
                    className="flex items-start gap-3 rounded-xl bg-[#161B26] px-4 py-3 text-sm text-[#E2E8F0]"
                  >
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#3B82F6]/20 text-xs font-extrabold text-[#60A5FA]">
                      {idx + 1}
                    </span>
                    <MathText text={s} className="leading-relaxed" />
                  </div>
                ))}
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#2EC492]/35 bg-[#2EC492]/10 px-4 py-3">
                <span className="text-xs font-bold text-[#2EC492] uppercase">
                  Kết quả
                </span>
                <span className="text-sm font-extrabold text-white">
                  <MathText text={liveExample.answer} />
                </span>
              </div>
            </div>
          </div>
        )}

        {/* STEP 3: Bài tập ghi nhớ nhanh */}
        {step === 2 && (
          <div className="mt-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-extrabold text-white">
                Bài tập ghi nhớ nhanh ({answeredQuickCount}/
                {liveQuickChecks.length} câu)
              </h2>
              <div className="flex items-center gap-2">
                {answeredQuickCount > 0 && (
                  <span className="rounded-full bg-[#2EC492]/15 px-3 py-1 text-xs font-bold text-[#2EC492]">
                    Đúng {correctQuickCount}/{liveQuickChecks.length}
                  </span>
                )}
                <button
                  type="button"
                  disabled={loadingAiQuiz}
                  onClick={() => void handleRegenerateQuickChecks()}
                  className="inline-flex items-center gap-1 rounded-xl border border-[#9B6BFF]/35 bg-[#9B6BFF]/15 px-3 py-1 text-xs font-bold text-[#C4B5FD] hover:bg-[#9B6BFF]/25 disabled:opacity-50"
                >
                  {loadingAiQuiz ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <RefreshCw className="h-3.5 w-3.5" />
                  )}
                  <span>Sinh câu mới bằng AI</span>
                </button>
              </div>
            </div>

            {liveQuickChecks.length === 0 ? (
              <div className="rounded-2xl border border-white/10 bg-[#0E1117] p-6 text-center text-sm text-[#94A3B8]">
                Bấm nút <strong>Sinh câu mới bằng AI</strong> ở trên để tạo câu
                hỏi luyện tập riêng cho bài này.
              </div>
            ) : (
              liveQuickChecks.map((quiz, qIdx) => {
                const chosen = quickAnswers[quiz.id];
                const isAnswered = chosen !== undefined;

                return (
                  <div
                    key={quiz.id}
                    className="rounded-2xl border border-white/10 bg-[#0E1117] p-5"
                  >
                    <p className="text-xs font-bold text-[#60A5FA]">
                      Câu {qIdx + 1} / {liveQuickChecks.length}
                    </p>
                    <p className="mt-1.5 text-base font-bold text-white">
                      <MathText text={quiz.question} />
                    </p>

                    <div className="mt-4 space-y-2.5">
                      {quiz.options.map((opt, optIdx) => {
                        const isChosen = chosen === optIdx;
                        const isCorrect = optIdx === quiz.correctIndex;

                        let btnStyle =
                          'border-white/10 bg-[#1B202C] text-[#E2E8F0] hover:border-[#3B82F6]/60';
                        let badgeStyle = 'bg-white/10 text-[#94A3B8]';

                        if (isAnswered) {
                          if (isCorrect) {
                            btnStyle =
                              'border-[#2EC492] bg-[#2EC492]/15 text-white';
                            badgeStyle = 'bg-[#2EC492] text-[#0E1117]';
                          } else if (isChosen) {
                            btnStyle =
                              'border-[#F45D32] bg-[#F45D32]/15 text-white';
                            badgeStyle = 'bg-[#F45D32] text-white';
                          }
                        }

                        return (
                          <button
                            key={optIdx}
                            type="button"
                            onClick={() =>
                              setQuickAnswers((prev) => ({
                                ...prev,
                                [quiz.id]: optIdx,
                              }))
                            }
                            className={`flex w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left text-sm font-semibold transition-all ${btnStyle}`}
                          >
                            <span className="flex items-center gap-3">
                              <span
                                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-extrabold ${badgeStyle}`}
                              >
                                {OPTION_LETTERS[optIdx]}
                              </span>
                              <MathText text={opt} />
                            </span>
                            {isAnswered && isCorrect && (
                              <CheckCircle2 className="h-4.5 w-4.5 shrink-0 text-[#2EC492]" />
                            )}
                            {isAnswered && isChosen && !isCorrect && (
                              <XCircle className="h-4.5 w-4.5 shrink-0 text-[#F45D32]" />
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {isAnswered && (
                      <div
                        className={`mt-3.5 rounded-xl px-4 py-3 text-xs leading-relaxed ${
                          chosen === quiz.correctIndex
                            ? 'border border-[#2EC492]/30 bg-[#2EC492]/10 text-[#A7F3D0]'
                            : 'border border-[#F45D32]/30 bg-[#F45D32]/10 text-[#FFD1B8]'
                        }`}
                      >
                        <strong className="font-bold">
                          {chosen === quiz.correctIndex
                            ? 'Chính xác! '
                            : 'Chưa đúng — '}
                        </strong>
                        <MathText text={quiz.explanation} />
                      </div>
                    )}
                  </div>
                );
              })
            )}

            {justCompleted && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#2EC492]/40 bg-[#2EC492]/10 p-4">
                <div className="flex items-center gap-2.5 text-sm font-bold text-[#2EC492]">
                  <CheckCircle2 className="h-5 w-5" />
                  <span>
                    Đã lưu trạng thái Đã học lên Supabase cho "{dbTopic.title}"!
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Link
                    to={`/roadmap?courseId=${encodeURIComponent(dbCourse.id)}`}
                    className="rounded-xl border border-white/10 bg-[#0E1117] px-3.5 py-2 text-xs font-bold text-white hover:bg-white/5"
                  >
                    Về lộ trình
                  </Link>
                  {nextTopic && (
                    <button
                      type="button"
                      onClick={() =>
                        navigate(`/learn/${dbCourse.id}/${nextTopic.id}`)
                      }
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#3B82F6] px-3.5 py-2 text-xs font-bold text-white hover:bg-blue-500"
                    >
                      <span>Bài tiếp theo</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Bottom Navigation Bar */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/5 pt-5">
          {step > 0 ? (
            <button
              type="button"
              onClick={() => setStep((s) => (s === 2 ? 1 : 0))}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-[#0E1117] px-4 py-2.5 text-sm font-bold text-[#CBD5E1] transition-colors hover:border-white/25 hover:text-white"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Phần trước</span>
            </button>
          ) : (
            <Link
              to={`/roadmap?courseId=${encodeURIComponent(dbCourse.id)}`}
              className="rounded-xl border border-white/10 bg-[#0E1117] px-4 py-2.5 text-sm font-bold text-[#94A3B8] transition-colors hover:text-white"
            >
              Dời bài sang ngày khác
            </Link>
          )}

          {step < 2 ? (
            <button
              type="button"
              onClick={() => setStep((s) => (s === 0 ? 1 : 2))}
              className="inline-flex items-center gap-2 rounded-xl bg-[#3B82F6] px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-blue-500"
            >
              <span>
                {step === 0
                  ? 'Xem ví dụ minh họa'
                  : `Làm ghi nhớ nhanh (${liveQuickChecks.length} câu)`}
              </span>
              <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => void handleCompleteLesson()}
              className="inline-flex items-center gap-2 rounded-xl bg-[#2EC492] px-5 py-2.5 text-sm font-extrabold text-[#0E1117] transition-colors hover:bg-[#26B082]"
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>Hoàn thành bài học</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          )}
        </div>
      </section>

      {/* Right Sidebar (4 cols) */}
      <aside className="space-y-6 lg:col-span-4">
        {/* Card 1: Kiến thức tiên quyết */}
        <div className="rounded-3xl border border-white/10 bg-[#1B202C] p-5">
          <h2 className="text-base font-extrabold text-white">
            Kiến thức tiên quyết
          </h2>
          <div className="mt-4 space-y-2.5">
            {prerequisites.map((req, idx) => (
              <div
                key={idx}
                className="flex items-center gap-3 rounded-2xl border border-white/5 bg-[#0E1117] px-3.5 py-3 text-sm font-semibold text-[#E2E8F0]"
              >
                <CheckCircle2 className="h-4.5 w-4.5 shrink-0 text-[#2EC492]" />
                <span>{req}</span>
              </div>
            ))}
          </div>
          <p className="mt-3.5 text-xs font-semibold text-[#2EC492]">
            Bạn đã hoàn thành đủ kiến thức nền tảng cho bài này.
          </p>
        </div>

        {/* Card 2: Real Chapter Topics from Supabase */}
        <div className="rounded-3xl border border-white/10 bg-[#1B202C] p-5">
          <h2 className="text-base font-extrabold text-white">
            Các bài trong chương
          </h2>
          <div className="mt-3.5 space-y-2">
            {chapterTopics.map((item) => {
              const isCurrent = item.id === dbTopic.id;
              const done = item.status === 'completed';
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate(`/learn/${dbCourse.id}/${item.id}`)}
                  className={`flex w-full items-center justify-between gap-2 rounded-2xl border px-3.5 py-3 text-left text-xs font-bold transition-colors ${
                    isCurrent
                      ? 'border-[#3B82F6] bg-[#3B82F6]/15 text-white'
                      : 'border-white/5 bg-[#0E1117] text-[#CBD5E1] hover:border-white/20'
                  }`}
                >
                  <span className="truncate">{item.title}</span>
                  {done && (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[#2EC492]" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </aside>
    </div>
  );
}

export default LearnPage;
