import { AlertTriangle } from 'lucide-react';
import { isSupabaseConfigured } from '../../../services/supabase';

export function SupabaseConfigBanner() {
  if (isSupabaseConfigured) return null;

  return (
    <div
      role="status"
      className="mb-4 flex items-start gap-2.5 rounded-2xl border border-[#FCD34D]/30 bg-[#FCD34D]/10 px-3.5 py-2.5 text-xs leading-relaxed text-[#FDE68A]"
    >
      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#FCD34D]" />
      <div>
        <p className="font-bold text-[#FCD34D]">Chưa cấu hình Supabase (.env)</p>
        <p className="mt-0.5 text-[#FDE68A]/90">
          Vui lòng thêm <code className="rounded bg-black/30 px-1">VITE_SUPABASE_URL</code> và{' '}
          <code className="rounded bg-black/30 px-1">VITE_SUPABASE_ANON_KEY</code> theo{' '}
          <code className="rounded bg-black/30 px-1">.env.example</code> để kích hoạt xác thực thật.
        </p>
      </div>
    </div>
  );
}
