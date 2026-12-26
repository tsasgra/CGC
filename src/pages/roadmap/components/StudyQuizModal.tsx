import { useEffect, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Clock,
  Sparkles,
  X,
  XCircle,
} from 'lucide-react';
import type { ScheduledTask } from '../../../types/study';

interface StudyQuizModalProps {
  task: ScheduledTask | null;
  onClose: () => void;
  onCompleteTask: (taskId: string, passed: boolean) => void;
}

export function StudyQuizModal({
  task,
  onClose,
  onCompleteTask,
}: StudyQuizModalProps) {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    setAnswers({});
    setSubmitted(false);
  }, [task?.id]);

  if (!task) return null;

  const hasQuizzes = task.quizzes.length > 0;
  const allAnswered =
    hasQuizzes && task.quizzes.every((q) => answers[q.id] !== undefined);
  const correctCount = task.quizzes.filter(
    (q) => answers[q.id] === q.correctIndex
  ).length;
  const passed = !hasQuizzes || correctCount === task.quizzes.length;

  const handleSubmitQuiz = () => {
    setSubmitted(true);
  };

  const handleFinish = () => {
    onCompleteTask(task.id, passed);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-white/10 bg-[#1B202C] p-6 shadow-2xl sm:p-7"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#3B82F6]/15 px-3 py-1 text-xs font-bold text-[#60A5FA]">
                <BookOpen className="h-3.5 w-3.5" />
                <span>{task.chapterTitle}</span>
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-medium text-[#94A3B8]">
                <Clock className="h-3.5 w-3.5" />
                <span>{task.estimatedMinutes} phút</span>
              </span>
            </div>
            <h2 className="mt-2.5 text-xl font-extrabold text-white">
              {task.title}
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

        {/* Core Theory Key Points */}
        <div className="mt-5 rounded-2xl border border-white/5 bg-[#0E1117] p-4">
          <h3 className="flex items-center gap-2 text-sm font-bold text-[#FCD34D]">
            <Sparkles className="h-4 w-4" />
            <span>Lý thuyết cốt lõi cần nhớ</span>
          </h3>
          <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-[#CBD5E1]">
            {task.keyPoints.length > 0 ? (
              task.keyPoints.map((point, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#3B82F6]" />
                  <span>{point}</span>
                </li>
              ))
            ) : (
              <li className="text-[#94A3B8]">
                Ôn tập lại khái niệm chính và ví dụ mẫu của chủ đề này trong đề
                cương.
              </li>
            )}
          </ul>
        </div>

        {/* Micro-Quiz Section */}
        {hasQuizzes && (
          <div className="mt-5 space-y-4">
            <h3 className="text-sm font-bold text-white">
              Micro-Quiz kiểm tra độ nhớ ({task.quizzes.length} câu)
            </h3>

            {task.quizzes.map((quiz, qIdx) => {
              const selected = answers[quiz.id];
              return (
                <div
                  key={quiz.id}
                  className="rounded-2xl border border-white/10 bg-[#0E1117] p-4"
                >
                  <p className="text-sm font-bold text-[#F8FAFC]">
                    Câu {qIdx + 1}: {quiz.question}
                  </p>
                  <div className="mt-3 space-y-2">
                    {quiz.options.map((option, optIdx) => {
                      const isChosen = selected === optIdx;
                      const isCorrectOption = optIdx === quiz.correctIndex;
                      let optionStyle =
                        'border-white/10 bg-[#1B202C] text-[#CBD5E1] hover:border-white/25';

                      if (submitted) {
                        if (isCorrectOption) {
                          optionStyle =
                            'border-[#2EC492] bg-[#2EC492]/15 text-[#2EC492] font-bold';
                        } else if (isChosen && !isCorrectOption) {
                          optionStyle =
                            'border-[#F45D32] bg-[#F45D32]/15 text-[#F45D32]';
                        }
                      } else if (isChosen) {
                        optionStyle =
                          'border-[#3B82F6] bg-[#3B82F6]/15 text-white font-semibold';
                      }

                      return (
                        <button
                          key={optIdx}
                          type="button"
                          disabled={submitted}
                          onClick={() =>
                            setAnswers((prev) => ({
                              ...prev,
                              [quiz.id]: optIdx,
                            }))
                          }
                          className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-sm transition-colors ${optionStyle}`}
                        >
                          <span>{option}</span>
                          {submitted && isCorrectOption && (
                            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#2EC492]" />
                          )}
                          {submitted && isChosen && !isCorrectOption && (
                            <XCircle className="h-4 w-4 shrink-0 text-[#F45D32]" />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {submitted && (
                    <p className="mt-3 rounded-xl bg-[#1B202C] px-3 py-2 text-xs text-[#94A3B8]">
                      <strong className="text-[#F8FAFC]">Giải thích: </strong>
                      {quiz.explanation}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Footer Actions */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          {submitted && hasQuizzes ? (
            <span
              className={`rounded-full px-3 py-1 text-xs font-bold ${
                passed
                  ? 'bg-[#2EC492]/15 text-[#2EC492]'
                  : 'bg-[#9B6BFF]/15 text-[#C4B5FD]'
              }`}
            >
              {passed
                ? `Xuất sắc! Đúng ${correctCount}/${task.quizzes.length} câu`
                : `Đúng ${correctCount}/${task.quizzes.length} câu · Gắn cờ Cần ôn lại`}
            </span>
          ) : (
            <span className="text-xs text-[#94A3B8]">
              {hasQuizzes
                ? 'Chọn đáp án để kiểm tra nhanh trước khi hoàn thành'
                : 'Đánh dấu hoàn thành sau khi bạn đã nắm vững lý thuyết'}
            </span>
          )}

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-white/10 bg-[#0E1117] px-4 py-2.5 text-sm font-semibold text-[#94A3B8] hover:text-white"
            >
              Đóng
            </button>

            {hasQuizzes && !submitted ? (
              <button
                type="button"
                disabled={!allAnswered}
                onClick={handleSubmitQuiz}
                className="rounded-xl bg-[#3B82F6] px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Chấm điểm Quiz
              </button>
            ) : (
              <button
                type="button"
                onClick={handleFinish}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#2EC492] px-5 py-2.5 text-sm font-bold text-[#0E1117] transition-colors hover:bg-[#26B082]"
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>
                  {passed ? 'Hoàn thành bài học' : 'Lưu trạng thái Cần ôn'}
                </span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
