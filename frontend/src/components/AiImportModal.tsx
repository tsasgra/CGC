import { useState } from 'react';
import { Sparkles, X } from 'lucide-react';
import type { CourseData } from '../types/study';
import { parseSyllabusToCourse } from '../services/gemini';

interface AiImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApplyCourse: (course: CourseData) => void;
}

export function AiImportModal({ isOpen, onClose, onApplyCourse }: AiImportModalProps) {
  const [rawText, setRawText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleAnalyze = async () => {
    setError(null);
    setLoading(true);
    try {
      const parsed = await parseSyllabusToCourse(rawText);
      // TODO (Human-in-the-loop): Frontend Dev bổ sung bước xem trước & chỉnh sửa chương/bài trước khi xác nhận
      onApplyCourse(parsed);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể phân tích đề cương.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
      <div className="w-full max-w-xl rounded-2xl bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-indigo-600" />
            <h2 className="text-lg font-bold text-slate-900">Import đề cương bằng AI</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            aria-label="Đóng"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="mt-2 text-sm text-slate-600">
          Dán nội dung đề cương môn học vào ô bên dưới. Gemini 2.5 Flash sẽ trích xuất chương, bài
          học và quiz có gắn nhãn <span className="font-semibold text-purple-700">AI-generated</span>.
        </p>

        <textarea
          value={rawText}
          onChange={(e) => setRawText(e.target.value)}
          rows={6}
          placeholder="Ví dụ: Chương 1: Hàm số và giới hạn... Chương 2: Đạo hàm và vi phân..."
          className="mt-4 w-full rounded-xl border border-slate-300 p-3 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
        />

        {error && (
          <p className="mt-2 rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
            {error}
          </p>
        )}

        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Hủy
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={handleAnalyze}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            {loading ? 'Đang phân tích...' : 'Phân tích đề cương'}
          </button>
        </div>
      </div>
    </div>
  );
}
