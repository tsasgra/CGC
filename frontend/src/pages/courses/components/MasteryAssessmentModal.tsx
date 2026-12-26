import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Brain,
  Calendar,
  CheckCircle2,
  Loader2,
  Sparkles,
  X,
} from 'lucide-react';
import {
  ApiError,
  courseApi,
  diagnosticApi,
  roadmapApi,
  type DiagnosticSubmitResponse,
  type QuizQuestionDTO,
  type SyllabusTreeDTO,
} from '../../../services/api';
import type { MasteryLevel } from '../../../types/study';
import { MASTERY_OPTIONS } from './coursesData';
import { MathText } from '../../../components/MathText';

interface MasteryAssessmentModalProps {
  courseId: string | null;
  onClose: () => void;
  onUpdated?: () => void;
}

export function MasteryAssessmentModal({
  courseId,
  onClose,
  onUpdated,
}: MasteryAssessmentModalProps) {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [courseTitle, setCourseTitle] = useState('');
  const [syllabusTree, setSyllabusTree] = useState<SyllabusTreeDTO | null>(null);
  const [examDate, setExamDate] = useState('');
  const [dailyMinutes, setDailyMinutes] = useState(45);
  const [masteryMap, setMasteryMap] = useState<Record<string, MasteryLevel>>({});

  // Diagnostic Quiz flow (AI Service)
  const [phase, setPhase] = useState<'assess' | 'diagnostic' | 'result'>('assess');
  const [diagnosticId, setDiagnosticId] = useState<string | null>(null);
  const [questions, setQuestions] = useState<QuizQuestionDTO[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [diagResult, setDiagResult] = useState<DiagnosticSubmitResponse | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!courseId) return;
    let active = true;
    setLoading(true);
    setError(null);
    setPhase('assess');
    setDiagResult(null);
    setQuestions([]);
    setAnswers({});

    void courseApi
      .getById(courseId)
      .then((res) => {
        if (!active) return;
        setCourseTitle(res.course.title);
        setSyllabusTree(res.syllabusTree);
        setExamDate(res.course.examDateTime ? res.course.examDateTime.slice(0, 10) : '');
        setDailyMinutes(res.course.dailyStudyMinutes || 45);
        setMasteryMap(
          Object.fromEntries(
            (res.syllabusTree?.chapters || []).map((ch) => [ch.id, 'vague' as MasteryLevel]),
          ),
        );
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err.message : 'Không thể tải thông tin khóa học.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [courseId]);

  if (!courseId) return null;

  const chapters = syllabusTree?.chapters || [];
  const totalTopicCount = chapters.reduce((s, ch) => s + (ch.topics?.length || 0), 0);

  const solidChapterIds = chapters
    .filter((ch) => masteryMap[ch.id] === 'solid')
    .map((ch) => ch.id);
  const solidTopicIds = chapters
    .filter((ch) => masteryMap[ch.id] === 'solid')
    .flatMap((ch) => (ch.topics || []).map((t) => t.id));

  const persistCourseScheduleSettings = async () => {
    if (!examDate) return;
    await courseApi.update(courseId, {
      examDateTime: `${examDate}T08:00:00.000Z`,
      dailyStudyMinutes: dailyMinutes,
    });
  };

  const handleStartDiagnosticQuiz = async () => {
    if (solidTopicIds.length === 0) {
      setError('Hãy đánh dấu ít nhất 1 chương là "Đã vững" để AI sinh bài kiểm tra đầu vào.');
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await persistCourseScheduleSettings();
      const res = await diagnosticApi.start(courseId, {
        knownTopicIds: solidTopicIds,
        knownChapterIds: solidChapterIds,
      });
      if (res.skipped || !res.diagnosticId || !res.questions?.length) {
        await handleApplyRoadmap('self_assess');
        return;
      }
      setDiagnosticId(res.diagnosticId);
      setQuestions(res.questions);
      setAnswers({});
      setPhase('diagnostic');
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : 'Không thể khởi tạo bài kiểm tra chẩn đoán.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmitDiagnostic = async () => {
    if (!diagnosticId) return;
    setSubmitting(true);
    setError(null);
    try {
      const payloadAnswers = questions.map((q) => ({
        questionId: q.id,
        answer: answers[q.id] ?? '',
      }));
      const res = await diagnosticApi.submit(courseId, {
        diagnosticId,
        answers: payloadAnswers,
      });
      setDiagResult(res);
      setPhase('result');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Không thể chấm bài Diagnostic.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleApplyRoadmap = async (mode: 'self_assess' | 'diagnostic') => {
    setSubmitting(true);
    setError(null);
    try {
      await persistCourseScheduleSettings();
      await roadmapApi.generate(courseId, {
        assessmentMode: mode,
        knownChapterIds: mode === 'self_assess' ? solidChapterIds : [],
        knownTopicIds: mode === 'self_assess' ? solidTopicIds : [],
        dailyStudyMinutes: dailyMinutes,
        strategy: 'normal',
      });
      onUpdated?.();
      onClose();
      navigate('/roadmap', { state: { courseId } });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Không thể cập nhật lộ trình.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-white/10 bg-[#1B202C] p-6 shadow-2xl sm:p-7">
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-[#3B82F6]/20 px-3 py-1 text-xs font-bold text-[#82ABFF]">
                <Brain className="h-3.5 w-3.5" />
                <span>
                  {phase === 'assess'
                    ? 'Đánh giá kiến thức & Diagnostic'
                    : phase === 'diagnostic'
                      ? 'Kiểm tra chẩn đoán AI'
                      : 'Kết quả chẩn đoán AI'}
                </span>
              </span>
              {chapters.length > 0 && (
                <span className="text-xs font-medium text-[#94A3B8]">
                  {chapters.length} chương · {totalTopicCount} chủ đề
                </span>
              )}
            </div>
            <h2 className="mt-2 text-2xl font-extrabold text-white">
              {courseTitle || 'Đang tải...'}
            </h2>
          </div>
          <button
            type="button"
            disabled={submitting}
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

        {loading ? (
          <div className="flex items-center justify-center gap-2 py-12 text-sm text-[#94A3B8]">
            <Loader2 className="h-5 w-5 animate-spin text-[#3B82F6]" />
            <span>Đang tải đề cương môn học...</span>
          </div>
        ) : phase === 'assess' ? (
          <>
            {/* Exam Date & Daily Minutes */}
            <div className="mt-5 grid grid-cols-1 gap-3 rounded-2xl border border-white/5 bg-[#0E1117] p-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-[#F8FAFC]">
                  <Calendar className="h-3.5 w-3.5 text-[#FCD34D]" />
                  <span>Ngày thi</span>
                </label>
                <input
                  type="date"
                  value={examDate}
                  onChange={(e) => setExamDate(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-[#1B202C] px-3 py-2 text-sm font-semibold text-white color-scheme-dark focus:border-[#3B82F6] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-bold text-[#F8FAFC]">
                  Thời lượng học / ngày (phút)
                </label>
                <input
                  type="number"
                  min={15}
                  max={360}
                  step={5}
                  value={dailyMinutes}
                  onChange={(e) => setDailyMinutes(Number(e.target.value) || 45)}
                  className="w-full rounded-xl border border-white/10 bg-[#1B202C] px-3 py-2 text-sm font-semibold text-white focus:border-[#3B82F6] focus:outline-none"
                />
              </div>
            </div>

            {/* Chapter Mastery Checklist */}
            <div className="mt-5 space-y-3">
              {chapters.map((chapter) => {
                const selected = masteryMap[chapter.id] ?? 'vague';
                return (
                  <div
                    key={chapter.id}
                    className="rounded-2xl border border-white/5 bg-[#0E1117] p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-sm font-bold text-white">{chapter.title}</h3>
                      <span className="text-xs text-[#94A3B8]">
                        {chapter.topics?.length || 0} chủ đề
                      </span>
                    </div>

                    <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                      {MASTERY_OPTIONS.map((opt) => {
                        const isActive = selected === opt.value;
                        return (
                          <button
                            key={opt.value}
                            type="button"
                            onClick={() =>
                              setMasteryMap((prev) => ({
                                ...prev,
                                [chapter.id]: opt.value,
                              }))
                            }
                            className={`rounded-xl border px-3 py-2 text-xs font-bold transition-all ${
                              isActive
                                ? opt.activeClass
                                : 'border-white/10 bg-[#1B202C] text-[#94A3B8] hover:border-white/20 hover:text-white'
                            }`}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Footer CTAs */}
            <div className="mt-6 flex flex-wrap items-center justify-end gap-2.5">
              <button
                type="button"
                disabled={submitting}
                onClick={onClose}
                className="rounded-xl border border-white/10 bg-[#0E1117] px-4 py-2.5 text-sm font-semibold text-[#94A3B8] hover:text-white"
              >
                Để sau
              </button>
              {solidTopicIds.length > 0 && (
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => void handleStartDiagnosticQuiz()}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#9B6BFF] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#8B5CF6] disabled:opacity-50"
                >
                  {submitting ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Sparkles className="h-4 w-4" />
                  )}
                  <span>Kiểm tra nhanh bằng AI ({solidTopicIds.length} bài)</span>
                </button>
              )}
              <button
                type="button"
                disabled={submitting}
                onClick={() => void handleApplyRoadmap('self_assess')}
                className="inline-flex items-center gap-2 rounded-xl bg-[#3B82F6] px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#2563EB] disabled:opacity-50"
              >
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>Cập nhật lộ trình</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </>
        ) : phase === 'diagnostic' ? (
          <div className="mt-5 space-y-4">
            <p className="text-sm text-[#94A3B8]">
              AI đã tạo {questions.length} câu hỏi nhanh để kiểm chứng phần kiến thức bạn đánh dấu đã vững.
            </p>
            {questions.map((q, idx) => (
              <div
                key={q.id}
                className="rounded-2xl border border-white/10 bg-[#0E1117] p-4"
              >
                <p className="text-sm font-bold text-white">
                  Câu {idx + 1}. <MathText text={q.promptLaTeX} />
                </p>
                {q.optionsLaTeX && q.optionsLaTeX.length > 0 ? (
                  <div className="mt-3 space-y-2">
                    {q.optionsLaTeX.map((opt) => {
                      const picked = answers[q.id] === opt;
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: opt }))}
                          className={`w-full rounded-xl border px-3.5 py-2.5 text-left text-xs font-medium transition-colors sm:text-sm ${
                            picked
                              ? 'border-[#3B82F6] bg-[#3B82F6]/20 text-white'
                              : 'border-white/10 bg-[#1B202C] text-[#CBD5E1] hover:border-white/25'
                          }`}
                        >
                          <MathText text={opt} />
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <input
                    type="text"
                    value={answers[q.id] || ''}
                    onChange={(e) =>
                      setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))
                    }
                    placeholder="Nhập đáp án của bạn..."
                    className="mt-3 w-full rounded-xl border border-white/10 bg-[#1B202C] px-3.5 py-2 text-sm text-white focus:border-[#3B82F6] focus:outline-none"
                  />
                )}
              </div>
            ))}

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                disabled={submitting}
                onClick={() => setPhase('assess')}
                className="rounded-xl border border-white/10 bg-[#0E1117] px-4 py-2.5 text-sm font-semibold text-[#94A3B8] hover:text-white"
              >
                Quay lại
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={() => void handleSubmitDiagnostic()}
                className="inline-flex items-center gap-2 rounded-xl bg-[#2EC492] px-5 py-2.5 text-sm font-bold text-[#0E1117] hover:bg-[#26B082] disabled:opacity-50"
              >
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>Nộp bài & Chấm điểm AI</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-5 space-y-4">
            <div className="flex items-center gap-3 rounded-2xl border border-[#2EC492]/30 bg-[#2EC492]/10 p-4">
              <CheckCircle2 className="h-7 w-7 shrink-0 text-[#2EC492]" />
              <div>
                <p className="text-base font-extrabold text-white">
                  Điểm chẩn đoán: {diagResult?.overallScore ?? 0}%
                </p>
                <p className="text-xs text-[#A7F3D0]">
                  Các chủ đề đạt mức Vững sẽ được đánh dấu hoàn thành, phần còn hổng sẽ được ưu tiên ôn lại.
                </p>
              </div>
            </div>

            <div className="space-y-2">
              {(diagResult?.topicEvaluations || []).map((ev) => (
                <div
                  key={ev.topicId}
                  className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#0E1117] px-4 py-3"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-white">
                      Chủ đề #{ev.topicId.slice(0, 8)} — {ev.scorePercent}%
                    </p>
                    {ev.gapSummaryLaTeX && (
                      <p className="mt-0.5 text-xs text-[#94A3B8]">
                        <MathText text={ev.gapSummaryLaTeX} />
                      </p>
                    )}
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold ${
                      ev.classification === 'strong'
                        ? 'bg-[#2EC492]/20 text-[#2EC492]'
                        : ev.classification === 'has_gap'
                          ? 'bg-[#FCD34D]/20 text-[#FCD34D]'
                          : 'bg-[#F45D32]/20 text-[#F45D32]'
                    }`}
                  >
                    {ev.classification === 'strong'
                      ? 'Vững'
                      : ev.classification === 'has_gap'
                        ? 'Còn hổng'
                        : 'Cần học lại'}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="button"
                disabled={submitting}
                onClick={() => void handleApplyRoadmap('diagnostic')}
                className="inline-flex items-center gap-2 rounded-xl bg-[#3B82F6] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#2563EB] disabled:opacity-50"
              >
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>Sinh lộ trình theo kết quả Diagnostic</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
