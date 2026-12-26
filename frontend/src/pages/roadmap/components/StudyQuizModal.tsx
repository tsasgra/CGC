import { useEffect, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  Clock,
  FileText,
  HelpCircle,
  Loader2,
  MessageSquare,
  RefreshCw,
  Send,
  Sparkles,
  Trophy,
  X,
  XCircle,
} from 'lucide-react';
import {
  ApiError,
  checkpointApi,
  quizApi,
  roadmapApi,
  type QuizQuestionDTO,
  type RoadmapCheckpointDTO,
  type RoadmapTopicDTO,
  type StartCheckpointResponse,
  type StartMicroQuizResponse,
  type SubmitCheckpointResponse,
  type SubmitMicroQuizResponse,
  type TopicDetailResponse,
} from '../../../services/api';
import { MathText } from '../../../components/MathText';

export type StudyModalTarget =
  | { kind: 'topic'; topic: RoadmapTopicDTO }
  | { kind: 'checkpoint'; checkpoint: RoadmapCheckpointDTO };

interface StudyQuizModalProps {
  courseId: string;
  target: StudyModalTarget | null;
  onClose: () => void;
  onRoadmapUpdated: (toastMsg: string) => void;
  onJumpToTopic?: (topicId: string) => void;
}

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  citations?: Array<{ sourceLabel?: string; fileName: string; pageNumber?: number | null }>;
}

export function StudyQuizModal({
  courseId,
  target,
  onClose,
  onRoadmapUpdated,
  onJumpToTopic,
}: StudyQuizModalProps) {
  // Topic Study state
  const [activeTab, setActiveTab] = useState<'summary' | 'qa' | 'quiz'>('summary');
  const [loadingTopic, setLoadingTopic] = useState(false);
  const [topicDetail, setTopicDetail] = useState<TopicDetailResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  // AI Q&A state
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [qaInput, setQaInput] = useState('');
  const [qaLoading, setQaLoading] = useState(false);

  // Micro-quiz state
  const [quizSession, setQuizSession] = useState<StartMicroQuizResponse | null>(null);
  const [quizLoading, setQuizLoading] = useState(false);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, string>>({});
  const [shownHints, setShownHints] = useState<Record<string, boolean>>({});
  const [quizSubmitting, setQuizSubmitting] = useState(false);
  const [quizResult, setQuizResult] = useState<SubmitMicroQuizResponse | null>(null);

  // Checkpoint state
  const [cpSession, setCpSession] = useState<StartCheckpointResponse | null>(null);
  const [cpLoading, setCpLoading] = useState(false);
  const [cpAnswers, setCpAnswers] = useState<Record<string, string>>({});
  const [cpSubmitting, setCpSubmitting] = useState(false);
  const [cpResult, setCpResult] = useState<SubmitCheckpointResponse | null>(null);
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);
  const [creatingRevision, setCreatingRevision] = useState(false);

  // Reset & load when target changes
  useEffect(() => {
    if (!target) return;
    setError(null);
    setActiveTab('summary');
    setTopicDetail(null);
    setChatHistory([]);
    setQaInput('');
    setQuizSession(null);
    setQuizAnswers({});
    setShownHints({});
    setQuizResult(null);
    setCpSession(null);
    setCpAnswers({});
    setCpResult(null);
    setSecondsLeft(null);

    let active = true;

    if (target.kind === 'topic') {
      setLoadingTopic(true);
      void roadmapApi
        .getTopicDetail(courseId, target.topic.id)
        .then((res) => {
          if (active) setTopicDetail(res);
        })
        .catch((err) => {
          if (active) {
            setError(err instanceof Error ? err.message : 'Không thể tải nội dung bài học từ AI.');
          }
        })
        .finally(() => {
          if (active) setLoadingTopic(false);
        });
    } else {
      setCpLoading(true);
      void checkpointApi
        .start(target.checkpoint.id, { includeSkipped: target.checkpoint.type === 'final' })
        .then((res) => {
          if (!active) return;
          setCpSession(res);
          const initAns: Record<string, string> = {};
          for (const a of res.savedAnswers || []) {
            if (a.answer != null) initAns[a.questionId] = String(a.answer);
          }
          setCpAnswers(initAns);
        })
        .catch((err) => {
          if (!active) return;
          // Resume active session if backend returned 409 ACTIVE_CHECKPOINT_SESSION
          if (err instanceof ApiError && err.status === 409 && err.data?.attemptId) {
            const d = err.data as unknown as StartCheckpointResponse;
            setCpSession(d);
            return;
          }
          setError(err instanceof Error ? err.message : 'Không thể bắt đầu bài Checkpoint.');
        })
        .finally(() => {
          if (active) setCpLoading(false);
        });
    }

    return () => {
      active = false;
    };
  }, [courseId, target]);

  // Countdown timer for active Checkpoint
  useEffect(() => {
    if (!cpSession?.expiresAt || cpResult) {
      setSecondsLeft(null);
      return;
    }
    const update = () => {
      const diff = Math.max(
        0,
        Math.floor((new Date(cpSession.expiresAt).getTime() - Date.now()) / 1000),
      );
      setSecondsLeft(diff);
    };
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, [cpSession?.expiresAt, cpResult]);

  if (!target) return null;

  const handleStartMicroQuiz = async (retake = false) => {
    if (target.kind !== 'topic') return;
    setActiveTab('quiz');
    setQuizLoading(true);
    setError(null);
    setQuizResult(null);
    try {
      const res = await quizApi.start(target.topic.id, { retake, questionCount: 10 });
      setQuizSession(res);
      const initAns: Record<string, string> = {};
      for (const a of res.savedAnswers || []) {
        if (a.answer != null) initAns[a.questionId] = String(a.answer);
      }
      setQuizAnswers(initAns);
      setShownHints({});
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể tạo Micro-quiz từ AI Service.');
    } finally {
      setQuizLoading(false);
    }
  };

  const handleSubmitMicroQuiz = async () => {
    if (!quizSession) return;
    setQuizSubmitting(true);
    setError(null);
    try {
      const payload = quizSession.questions.map((q) => ({
        questionId: q.id,
        answer: quizAnswers[q.id] ?? '',
      }));
      const res = await quizApi.submit(quizSession.attemptId, payload);
      setQuizResult(res);
      onRoadmapUpdated(
        res.passed
          ? `Xuất sắc! Bạn đạt ${res.scorePercent}% và đã hoàn thành chủ đề.`
          : `Bạn đạt ${res.scorePercent}%. Hệ thống đã đánh dấu Cần ôn lại.`,
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể nộp bài Micro-quiz.');
    } finally {
      setQuizSubmitting(false);
    }
  };

  const handleAskQA = async () => {
    if (target.kind !== 'topic' || !qaInput.trim() || qaLoading) return;
    const question = qaInput.trim();
    const nextHistory: ChatMessage[] = [...chatHistory, { role: 'user', content: question }];
    setChatHistory(nextHistory);
    setQaInput('');
    setQaLoading(true);
    setError(null);
    try {
      const res = await roadmapApi.askTopicQA(courseId, target.topic.id, {
        question,
        chatHistory: nextHistory.slice(-8).map((m) => ({ role: m.role, content: m.content })),
      });
      setChatHistory((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: res.answerMarkdownLaTeX,
          citations: res.citations,
        },
      ]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'AI Tutor tạm thời không phản hồi.');
    } finally {
      setQaLoading(false);
    }
  };

  const handleSubmitCheckpoint = async (autoSubmitted = false) => {
    if (!cpSession || cpSubmitting) return;
    setCpSubmitting(true);
    setError(null);
    try {
      const payload = cpSession.questions.map((q) => ({
        questionId: q.id,
        answer: cpAnswers[q.id] ?? '',
      }));
      const res = await checkpointApi.submit(cpSession.attemptId, {
        answers: payload,
        autoSubmittedByTimer: autoSubmitted,
      });
      setCpResult(res);
      onRoadmapUpdated(
        `Đã nộp Checkpoint (${res.scorePercent}%)${res.weakTopics.length ? ` · ${res.weakTopics.length} chủ đề cần ôn lại` : ''}.`,
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể nộp bài Checkpoint.');
    } finally {
      setCpSubmitting(false);
    }
  };

  const handleGenerateRevisionRoadmap = async () => {
    if (!cpResult) return;
    setCreatingRevision(true);
    setError(null);
    try {
      const res = await checkpointApi.generateRevisionRoadmap(cpResult.attemptId, {
        includeSkippedWeakTopics: true,
      });
      onRoadmapUpdated(`Đã sinh lộ trình ôn tập mới cho ${res.reviewTopicCount} chủ đề yếu!`);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể tạo lộ trình ôn tập mới.');
    } finally {
      setCreatingRevision(false);
    }
  };

  const renderQuestionCard = (
    q: QuizQuestionDTO,
    idx: number,
    answersMap: Record<string, string>,
    setAnswer: (qId: string, val: string) => void,
    resultItem?: {
      isCorrect: boolean;
      correctAnswerLaTeX: string;
      explanationLaTeX: string;
      citation?: { sourceLabel?: string; fileName: string; pageNumber?: number | null };
    },
    allowHint = true,
  ) => {
    const chosen = answersMap[q.id] ?? '';
    const locked = Boolean(resultItem);

    return (
      <div key={q.id} className="rounded-2xl border border-white/10 bg-[#0E1117] p-4">
        <div className="flex items-start justify-between gap-3">
          <p className="text-sm font-bold text-[#F8FAFC]">
            Câu {idx + 1}: <MathText text={q.promptLaTeX} />
          </p>
          {allowHint && q.hintLaTeX && !locked && (
            <button
              type="button"
              onClick={() => setShownHints((prev) => ({ ...prev, [q.id]: !prev[q.id] }))}
              className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#FCD34D]/15 px-2 py-1 text-[11px] font-bold text-[#FCD34D] hover:bg-[#FCD34D]/25"
            >
              <HelpCircle className="h-3 w-3" />
              <span>Gợi ý</span>
            </button>
          )}
        </div>

        {shownHints[q.id] && q.hintLaTeX && !locked && (
          <p className="mt-2 rounded-xl border border-[#FCD34D]/25 bg-[#FCD34D]/10 px-3 py-2 text-xs text-[#FDE68A]">
            <MathText text={q.hintLaTeX} />
          </p>
        )}

        {q.optionsLaTeX && q.optionsLaTeX.length > 0 ? (
          <div className="mt-3 space-y-2">
            {q.optionsLaTeX.map((option) => {
              const isChosen = chosen === option;
              const isCorrectOpt = resultItem && resultItem.correctAnswerLaTeX === option;

              let style = 'border-white/10 bg-[#1B202C] text-[#CBD5E1] hover:border-white/25';
              if (locked) {
                if (isCorrectOpt) {
                  style = 'border-[#2EC492] bg-[#2EC492]/15 text-[#2EC492] font-bold';
                } else if (isChosen && !resultItem?.isCorrect) {
                  style = 'border-[#F45D32] bg-[#F45D32]/15 text-[#F45D32]';
                }
              } else if (isChosen) {
                style = 'border-[#3B82F6] bg-[#3B82F6]/15 text-white font-semibold';
              }

              return (
                <button
                  key={option}
                  type="button"
                  disabled={locked}
                  onClick={() => setAnswer(q.id, option)}
                  className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-xs transition-colors sm:text-sm ${style}`}
                >
                  <MathText text={option} />
                  {locked && isCorrectOpt && (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[#2EC492]" />
                  )}
                  {locked && isChosen && !resultItem?.isCorrect && (
                    <XCircle className="h-4 w-4 shrink-0 text-[#F45D32]" />
                  )}
                </button>
              );
            })}
          </div>
        ) : (
          <input
            type="text"
            disabled={locked}
            value={chosen}
            onChange={(e) => setAnswer(q.id, e.target.value)}
            placeholder="Nhập kết quả (hỗ trợ công thức toán học)..."
            className="mt-3 w-full rounded-xl border border-white/10 bg-[#1B202C] px-3.5 py-2.5 text-sm text-white placeholder:text-[#64748B] focus:border-[#3B82F6] focus:outline-none disabled:opacity-70"
          />
        )}

        {resultItem && (
          <div className="mt-3 space-y-1 rounded-xl bg-[#1B202C] px-3 py-2.5 text-xs text-[#CBD5E1]">
            <p>
              <strong className={resultItem.isCorrect ? 'text-[#2EC492]' : 'text-[#F45D32]'}>
                {resultItem.isCorrect ? (
                  'Chính xác!'
                ) : (
                  <>
                    Đáp án đúng: <MathText text={resultItem.correctAnswerLaTeX} />
                  </>
                )}
              </strong>
            </p>
            {resultItem.explanationLaTeX && (
              <p className="text-[#94A3B8]">
                <MathText text={resultItem.explanationLaTeX} />
              </p>
            )}
            {resultItem.citation && (
              <p className="inline-flex items-center gap-1 text-[11px] text-[#60A5FA]">
                <FileText className="h-3 w-3" />
                <span>
                  Nguồn: {resultItem.citation.sourceLabel || resultItem.citation.fileName}
                  {resultItem.citation.pageNumber ? ` (trang ${resultItem.citation.pageNumber})` : ''}
                </span>
              </p>
            )}
          </div>
        )}
      </div>
    );
  };

  const formattedTimer =
    secondsLeft !== null
      ? `${String(Math.floor(secondsLeft / 60)).padStart(2, '0')}:${String(secondsLeft % 60).padStart(2, '0')}`
      : null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-white/10 bg-[#1B202C] p-6 shadow-2xl sm:p-7"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              {target.kind === 'topic' ? (
                <>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#3B82F6]/15 px-3 py-1 text-xs font-bold text-[#60A5FA]">
                    <BookOpen className="h-3.5 w-3.5" />
                    <span>{topicDetail?.breadcrumb?.chapterTitle || 'Bài học chủ đề'}</span>
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-[#94A3B8]">
                    <Clock className="h-3.5 w-3.5" />
                    <span>{target.topic.estimatedMinutes} phút</span>
                  </span>
                </>
              ) : (
                <>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#9B6BFF]/20 px-3 py-1 text-xs font-bold text-[#C4B5FD]">
                    <Trophy className="h-3.5 w-3.5" />
                    <span>
                      {target.checkpoint.type === 'final' ? 'Final Checkpoint' : 'Chapter Checkpoint'}
                    </span>
                  </span>
                  {formattedTimer && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#F45D32]/20 px-2.5 py-1 text-xs font-extrabold text-[#FF8A65] tabular-nums">
                      <Clock className="h-3.5 w-3.5" />
                      <span>{formattedTimer}</span>
                    </span>
                  )}
                </>
              )}
            </div>
            <h2 className="mt-2 text-xl font-extrabold text-white">
              {target.kind === 'topic' ? target.topic.title : target.checkpoint.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 text-[#94A3B8] transition-colors hover:bg-white/5 hover:text-white"
            aria-label="Đóng"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2 rounded-xl border border-[#F45D32]/40 bg-[#F45D32]/10 p-3 text-xs font-medium text-[#FFD1B8]"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#F45D32]" />
            <span>{error}</span>
          </div>
        )}

        {/* ==================== TOPIC STUDY + Q&A + MICRO-QUIZ ==================== */}
        {target.kind === 'topic' && (
          <>
            {/* 3 Tabs */}
            <div className="mt-5 flex flex-wrap gap-2 border-b border-white/10 pb-3">
              <button
                type="button"
                onClick={() => setActiveTab('summary')}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-colors ${
                  activeTab === 'summary'
                    ? 'bg-[#3B82F6] text-white'
                    : 'bg-[#0E1117] text-[#94A3B8] hover:text-white'
                }`}
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>Tóm tắt AI & Nguồn</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('qa')}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-colors ${
                  activeTab === 'qa'
                    ? 'bg-[#9B6BFF] text-white'
                    : 'bg-[#0E1117] text-[#94A3B8] hover:text-white'
                }`}
              >
                <MessageSquare className="h-3.5 w-3.5" />
                <span>Hỏi đáp AI Tutor</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  if (!quizSession) {
                    void handleStartMicroQuiz(false);
                  } else {
                    setActiveTab('quiz');
                  }
                }}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-colors ${
                  activeTab === 'quiz'
                    ? 'bg-[#2EC492] text-[#0E1117]'
                    : 'bg-[#0E1117] text-[#94A3B8] hover:text-white'
                }`}
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>Làm Micro-Quiz</span>
              </button>
            </div>

            {activeTab === 'summary' && (
              <div className="mt-4 space-y-4">
                {loadingTopic ? (
                  <div className="flex items-center justify-center gap-2 py-12 text-sm text-[#94A3B8]">
                    <Loader2 className="h-5 w-5 animate-spin text-[#3B82F6]" />
                    <span>AI đang tổng hợp kiến thức & trích dẫn tài liệu...</span>
                  </div>
                ) : topicDetail ? (
                  <>
                    <div className="rounded-2xl border border-white/5 bg-[#0E1117] p-4">
                      <h3 className="flex items-center gap-2 text-sm font-bold text-[#FCD34D]">
                        <Sparkles className="h-4 w-4" />
                        <span>Tóm tắt trọng tâm (AI)</span>
                      </h3>
                      <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-[#CBD5E1]">
                        <MathText text={topicDetail.summaryMarkdownLaTeX} />
                      </p>
                    </div>

                    {topicDetail.keyFormulasLaTeX?.length > 0 && (
                      <div className="rounded-2xl border border-[#3B82F6]/25 bg-[#3B82F6]/10 p-4">
                        <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#82ABFF]">
                          Công thức trọng tâm
                        </h3>
                        <ul className="mt-2.5 space-y-2">
                          {topicDetail.keyFormulasLaTeX.map((f, i) => (
                            <li
                              key={i}
                              className="rounded-xl bg-[#0E1117]/80 px-4 py-2.5 text-sm text-white"
                            >
                              <MathText text={f} block />
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {topicDetail.workedExamples?.length > 0 && (
                      <div className="rounded-2xl border border-white/10 bg-[#0E1117] p-4">
                        <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#2EC492]">
                          Ví dụ minh họa
                        </h3>
                        <div className="mt-2.5 space-y-3">
                          {topicDetail.workedExamples.map((ex, i) => (
                            <div key={i} className="rounded-xl bg-[#1B202C] p-3.5 text-xs text-[#CBD5E1] sm:text-sm">
                              <p className="font-bold text-white">
                                <MathText text={ex.problemLaTeX} />
                              </p>
                              <ul className="mt-2 space-y-1.5 text-[#CBD5E1]">
                                {ex.stepsLaTeX.map((s, j) => (
                                  <li key={j}>
                                    • <MathText text={s} />
                                  </li>
                                ))}
                              </ul>
                              <p className="mt-2.5 font-semibold text-[#2EC492]">
                                Kết quả: <MathText text={ex.finalAnswerLaTeX} />
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {topicDetail.commonMistakesLaTeX?.length > 0 && (
                      <div className="rounded-2xl border border-[#F45D32]/25 bg-[#F45D32]/10 p-4">
                        <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#FF8A65]">
                          Lỗi sai thường gặp
                        </h3>
                        <ul className="mt-2 space-y-1.5 text-xs text-[#FFD1B8] sm:text-sm">
                          {topicDetail.commonMistakesLaTeX.map((m, i) => (
                            <li key={i}>
                              • <MathText text={m} />
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {topicDetail.citations?.length > 0 && (
                      <div className="rounded-2xl border border-white/10 bg-[#0E1117] p-4">
                        <h3 className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#94A3B8]">
                          <FileText className="h-3.5 w-3.5 text-[#60A5FA]" />
                          <span>Trích dẫn nguồn gốc (RAG)</span>
                        </h3>
                        <div className="mt-2 flex flex-wrap gap-2">
                          {topicDetail.citations.map((c, i) => (
                            <span
                              key={i}
                              className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-[#1B202C] px-3 py-1 text-xs font-semibold text-[#CBD5E1]"
                            >
                              <FileText className="h-3 w-3 text-[#60A5FA]" />
                              <span>{c.sourceLabel || `${c.fileName}, trang ${c.pageNumber ?? 1}`}</span>
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="flex justify-end pt-2">
                      <button
                        type="button"
                        onClick={() => void handleStartMicroQuiz(false)}
                        className="inline-flex items-center gap-2 rounded-xl bg-[#2EC492] px-5 py-2.5 text-sm font-bold text-[#0E1117] hover:bg-[#26B082]"
                      >
                        <CheckCircle2 className="h-4 w-4" />
                        <span>Bắt đầu Micro-Quiz hoàn thành bài</span>
                      </button>
                    </div>
                  </>
                ) : null}
              </div>
            )}

            {activeTab === 'qa' && (
              <div className="mt-4 flex flex-col gap-3">
                <div className="max-h-80 min-h-48 space-y-3 overflow-y-auto rounded-2xl border border-white/10 bg-[#0E1117] p-4">
                  {chatHistory.length === 0 ? (
                    <div className="py-8 text-center text-xs text-[#94A3B8]">
                      <MessageSquare className="mx-auto mb-2 h-6 w-6 text-[#9B6BFF]" />
                      <p>Đặt câu hỏi bất kỳ về lý thuyết hoặc bài tập của chủ đề này.</p>
                      <p className="mt-1 text-[11px] text-[#64748B]">
                        AI Tutor sẽ tra cứu tài liệu RAG (chung & riêng của bạn) và trích dẫn số trang.
                      </p>
                    </div>
                  ) : (
                    chatHistory.map((msg, idx) => (
                      <div
                        key={idx}
                        className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                      >
                        <div
                          className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed sm:text-sm ${
                            msg.role === 'user'
                              ? 'bg-[#3B82F6] text-white'
                              : 'border border-white/10 bg-[#1B202C] text-[#F8FAFC]'
                          }`}
                        >
                          <p className="whitespace-pre-line">
                            <MathText text={msg.content} />
                          </p>
                          {msg.citations && msg.citations.length > 0 && (
                            <div className="mt-2 flex flex-wrap gap-1.5 border-t border-white/10 pt-2">
                              {msg.citations.map((c, ci) => (
                                <span
                                  key={ci}
                                  className="rounded-md bg-black/25 px-2 py-0.5 text-[10px] text-[#93C5FD]"
                                >
                                  {c.sourceLabel || `${c.fileName} (tr.${c.pageNumber ?? 1})`}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                  {qaLoading && (
                    <div className="flex items-center gap-2 text-xs text-[#94A3B8]">
                      <Loader2 className="h-4 w-4 animate-spin text-[#9B6BFF]" />
                      <span>AI Tutor đang suy nghĩ...</span>
                    </div>
                  )}
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    void handleAskQA();
                  }}
                  className="flex items-center gap-2"
                >
                  <input
                    type="text"
                    value={qaInput}
                    onChange={(e) => setQaInput(e.target.value)}
                    placeholder="Hỏi AI về định lý, công thức hoặc ví dụ trong bài này..."
                    className="flex-1 rounded-xl border border-white/10 bg-[#0E1117] px-4 py-2.5 text-sm text-white placeholder:text-[#64748B] focus:border-[#9B6BFF] focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={qaLoading || !qaInput.trim()}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#9B6BFF] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#8B5CF6] disabled:opacity-50"
                  >
                    <Send className="h-4 w-4" />
                    <span>Gửi</span>
                  </button>
                </form>
              </div>
            )}

            {activeTab === 'quiz' && (
              <div className="mt-4 space-y-4">
                {quizLoading ? (
                  <div className="flex items-center justify-center gap-2 py-12 text-sm text-[#94A3B8]">
                    <Loader2 className="h-5 w-5 animate-spin text-[#2EC492]" />
                    <span>AI đang sinh câu hỏi Micro-Quiz cho chủ đề này...</span>
                  </div>
                ) : quizSession ? (
                  <>
                    <div className="flex items-center justify-between text-xs text-[#94A3B8]">
                      <span>
                        Micro-Quiz ({quizSession.questions.length} câu · Đạt từ {quizSession.passThreshold}%)
                      </span>
                      {quizResult && (
                        <span
                          className={`rounded-full px-3 py-1 font-bold ${
                            quizResult.passed
                              ? 'bg-[#2EC492]/20 text-[#2EC492]'
                              : 'bg-[#F45D32]/20 text-[#FF8A65]'
                          }`}
                        >
                          Điểm: {quizResult.scorePercent}% — {quizResult.passed ? 'ĐẠT' : 'CẦN ÔN LẠI'}
                        </span>
                      )}
                    </div>

                    {quizSession.questions.map((q, idx) =>
                      renderQuestionCard(
                        q,
                        idx,
                        quizAnswers,
                        (qId, val) => setQuizAnswers((prev) => ({ ...prev, [qId]: val })),
                        quizResult?.results.find((r) => r.questionId === q.id),
                        true,
                      ),
                    )}

                    <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2">
                      {!quizResult ? (
                        <button
                          type="button"
                          disabled={
                            quizSubmitting ||
                            quizSession.questions.some((q) => !quizAnswers[q.id]?.trim())
                          }
                          onClick={() => void handleSubmitMicroQuiz()}
                          className="inline-flex items-center gap-2 rounded-xl bg-[#3B82F6] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#2563EB] disabled:opacity-50"
                        >
                          {quizSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
                          <span>Nộp bài & Chấm điểm AI</span>
                        </button>
                      ) : (
                        <>
                          {!quizResult.passed && (
                            <button
                              type="button"
                              onClick={() => void handleStartMicroQuiz(true)}
                              className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-[#0E1117] px-4 py-2.5 text-sm font-bold text-white hover:bg-white/5"
                            >
                              <RefreshCw className="h-4 w-4" />
                              <span>Làm lại đề mới</span>
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={onClose}
                            className="rounded-xl bg-[#2EC492] px-5 py-2.5 text-sm font-bold text-[#0E1117] hover:bg-[#26B082]"
                          >
                            Quay về lộ trình
                          </button>
                        </>
                      )}
                    </div>
                  </>
                ) : null}
              </div>
            )}
          </>
        )}

        {/* ==================== CHECKPOINT (CHAPTER & FINAL) ==================== */}
        {target.kind === 'checkpoint' && (
          <div className="mt-5 space-y-4">
            {cpLoading ? (
              <div className="flex items-center justify-center gap-2 py-12 text-sm text-[#94A3B8]">
                <Loader2 className="h-5 w-5 animate-spin text-[#9B6BFF]" />
                <span>AI đang sinh đề Checkpoint tổng hợp...</span>
              </div>
            ) : cpSession ? (
              <>
                {cpResult && (
                  <div className="space-y-3 rounded-2xl border border-[#FCD34D]/35 bg-[#FCD34D]/10 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-base font-extrabold text-white">
                          Kết quả Checkpoint: {cpResult.scorePercent}%
                        </p>
                        {cpResult.readinessScore != null && (
                          <p className="text-xs font-bold text-[#FCD34D]">
                            Readiness Score (Mức độ sẵn sàng đi thi): {cpResult.readinessScore}%
                          </p>
                        )}
                      </div>
                      {cpResult.canGenerateRevisionRoadmap && (
                        <button
                          type="button"
                          disabled={creatingRevision}
                          onClick={() => void handleGenerateRevisionRoadmap()}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-[#FCD34D] px-4 py-2 text-xs font-extrabold text-[#111827] hover:bg-[#FBBF24] disabled:opacity-50"
                        >
                          {creatingRevision && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                          <span>Tạo lộ trình ôn tập mới đến ngày thi</span>
                        </button>
                      )}
                    </div>

                    {cpResult.weakTopics.length > 0 && (
                      <div>
                        <p className="mb-1.5 text-xs font-bold text-[#FFD1B8]">
                          Chủ đề cần ôn lại ({cpResult.weakTopics.length}):
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {cpResult.weakTopics.map((wt) => (
                            <button
                              key={wt.topicId}
                              type="button"
                              onClick={() => onJumpToTopic?.(wt.topicId)}
                              className="rounded-lg border border-[#F45D32]/40 bg-[#0E1117] px-2.5 py-1 text-xs font-semibold text-[#FFD1B8] hover:border-[#F45D32] hover:text-white"
                            >
                              Ôn lại: {wt.title}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {cpSession.questions.map((q, idx) =>
                  renderQuestionCard(
                    q,
                    idx,
                    cpAnswers,
                    (qId, val) => setCpAnswers((prev) => ({ ...prev, [qId]: val })),
                    cpResult?.results.find((r) => r.questionId === q.id),
                    cpSession.type !== 'final',
                  ),
                )}

                <div className="flex justify-end gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="rounded-xl border border-white/10 bg-[#0E1117] px-4 py-2.5 text-sm font-semibold text-[#94A3B8] hover:text-white"
                  >
                    Đóng
                  </button>
                  {!cpResult && (
                    <button
                      type="button"
                      disabled={cpSubmitting}
                      onClick={() => void handleSubmitCheckpoint(false)}
                      className="inline-flex items-center gap-2 rounded-xl bg-[#9B6BFF] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#8B5CF6] disabled:opacity-50"
                    >
                      {cpSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
                      <span>Nộp bài Checkpoint</span>
                    </button>
                  )}
                </div>
              </>
            ) : null}
          </div>
        )}
      </div>
    </div>
  );
}
