import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LayoutGrid, LogIn, LogOut, ShieldCheck, UserPlus } from 'lucide-react';
import {
  AUTH_SESSION_UPDATED_EVENT,
  performSignOut,
  readStoredAuthSession,
  syncSupabaseSessionToLocal,
  type StoredAuthSession,
} from '../auth/authSession';
import {
  getCurrentAuthSession,
  subscribeAuthStateChange,
} from '../../services/supabase';

export function DashboardPage() {
  const navigate = useNavigate();
  const [session, setSession] = useState<StoredAuthSession | null>(() =>
    readStoredAuthSession(),
  );

  useEffect(() => {
    const syncLocal = () => setSession(readStoredAuthSession());
    window.addEventListener(AUTH_SESSION_UPDATED_EVENT, syncLocal);
    window.addEventListener('storage', syncLocal);

    let active = true;
    void getCurrentAuthSession().then((sbSession) => {
      if (!active || !sbSession) return;
      setSession(syncSupabaseSessionToLocal(sbSession));
    });

    const unsubscribe = subscribeAuthStateChange((_event, sbSession) => {
      setSession(syncSupabaseSessionToLocal(sbSession));
    });

    return () => {
      active = false;
      unsubscribe();
      window.removeEventListener(AUTH_SESSION_UPDATED_EVENT, syncLocal);
      window.removeEventListener('storage', syncLocal);
    };
  }, []);

  const handleLogout = async () => {
    await performSignOut();
    setSession(null);
    navigate('/login');
  };

  return (
    <div className="flex min-h-[72vh] flex-col items-center justify-center rounded-3xl border-2 border-dashed border-white/15 bg-[#1B202C]/50 p-8 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#3B82F6]/15 text-[#82ABFF] ring-1 ring-[#3B82F6]/30">
        <LayoutGrid className="h-7 w-7" />
      </div>

      <h1 className="text-2xl font-bold text-white">Tổng quan / Dashboard (Placeholder)</h1>
      <p className="mt-2 max-w-md text-sm text-[#94A3B8]">
        Nhánh <code className="rounded-lg bg-[#0E1117] px-2 py-0.5 text-[#3B82F6]">feat/auth</code>{' '}
        tạm để Dashboard ở dạng Placeholder để tập trung kiểm thử luồng Đăng nhập / Đăng ký.
        Toàn bộ component Dashboard đã làm vẫn được giữ nguyên trong{' '}
        <code className="rounded-lg bg-[#0E1117] px-2 py-0.5 text-[#3B82F6]">
          src/pages/dashboard/components/
        </code>
        .
      </p>

      <div className="mt-6 w-full max-w-md rounded-2xl border border-white/10 bg-[#0E1117] p-4 text-left">
        {session ? (
          <div className="space-y-1.5">
            <p className="inline-flex items-center gap-1.5 text-xs font-bold text-[#2EC492]">
              <ShieldCheck className="h-4 w-4" />
              <span>
                Đang đăng nhập ({session.provider === 'supabase' ? 'Supabase Auth' : 'Demo'})
              </span>
            </p>
            <p className="text-base font-bold text-white">{session.fullName}</p>
            <p className="text-xs text-[#94A3B8]">
              {session.email}
              {session.username ? ` · @${session.username}` : ''}
            </p>
          </div>
        ) : (
          <div>
            <p className="text-sm font-bold text-white">Chưa đăng nhập</p>
            <p className="mt-1 text-xs text-[#94A3B8]">
              Hãy đăng nhập hoặc đăng ký tài khoản để kiểm thử phiên xác thực Supabase.
            </p>
          </div>
        )}
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <Link
          to="/login"
          className="inline-flex items-center gap-2 rounded-xl bg-[#3B82F6] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#2563EB]"
        >
          <LogIn className="h-4 w-4" />
          <span>Đi tới Đăng nhập</span>
        </Link>

        <Link
          to="/register"
          className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-[#0E1117] px-5 py-2.5 text-sm font-semibold text-[#F8FAFC] transition-colors hover:bg-white/5"
        >
          <UserPlus className="h-4 w-4 text-[#2EC492]" />
          <span>Đăng ký</span>
        </Link>

        {session && (
          <button
            type="button"
            onClick={() => void handleLogout()}
            className="inline-flex items-center gap-2 rounded-xl border border-red-500/40 bg-red-500/10 px-5 py-2.5 text-sm font-semibold text-red-400 transition-colors hover:bg-red-500/20"
          >
            <LogOut className="h-4 w-4" />
            <span>Đăng xuất</span>
          </button>
        )}
      </div>
    </div>
  );
}

export default DashboardPage;
