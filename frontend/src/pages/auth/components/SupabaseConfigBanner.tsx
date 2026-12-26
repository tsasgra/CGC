import { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, Cpu } from 'lucide-react';
import { healthApi } from '../../../services/api';

/**
 * Lightweight connection status banner for Login / Register pages.
 * Verifies live Backend & AI Service connectivity instead of requiring direct client-side Supabase keys.
 */
export function SupabaseConfigBanner() {
  const [status, setStatus] = useState<'checking' | 'connected' | 'offline'>('checking');
  const [aiConnected, setAiConnected] = useState<boolean | null>(null);

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        await healthApi.checkBackend();
        if (!active) return;
        setStatus('connected');
        try {
          const ai = await healthApi.checkAi();
          if (active) setAiConnected(Boolean(ai.connected));
        } catch {
          if (active) setAiConnected(false);
        }
      } catch {
        if (active) setStatus('offline');
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  if (status === 'checking') return null;

  if (status === 'offline') {
    return (
      <div
        role="status"
        className="mb-4 flex items-start gap-2.5 rounded-2xl border border-[#F45D32]/40 bg-[#F45D32]/10 px-3.5 py-2.5 text-xs leading-relaxed text-[#FFD1B8]"
      >
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#F45D32]" />
        <div>
          <p className="font-bold text-[#F45D32]">Chưa kết nối được tới Backend API</p>
          <p className="mt-0.5 text-[#FFD1B8]/90">
            Hãy đảm bảo máy chủ Backend đang chạy tại <code className="rounded bg-black/30 px-1">http://localhost:5001</code>.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      role="status"
      className="mb-4 flex items-center justify-between gap-2 rounded-2xl border border-[#2EC492]/25 bg-[#2EC492]/10 px-3.5 py-2 text-[11px] font-medium text-[#A7F3D0]"
    >
      <span className="inline-flex items-center gap-1.5">
        <CheckCircle2 className="h-3.5 w-3.5 text-[#2EC492]" />
        <span>Backend API đã sẵn sàng</span>
      </span>
      {aiConnected !== null && (
        <span className="inline-flex items-center gap-1 text-[11px] text-[#CBD5E1]">
          <Cpu className="h-3.5 w-3.5 text-[#60A5FA]" />
          <span>{aiConnected ? 'AI Service: Live' : 'AI Service: Fallback'}</span>
        </span>
      )}
    </div>
  );
}
