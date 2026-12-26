import { Link, Outlet } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { MiuLearnLogo } from './MainLayout';

export function AuthLayout() {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center bg-[#0E1117] px-4 py-12 text-[#F8FAFC]">
      <Link
        to="/"
        className="absolute top-6 left-6 inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-[#1B202C] px-3.5 py-2 text-xs font-semibold text-[#94A3B8] transition-colors hover:bg-[#1E2433] hover:text-white"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Về trang chủ</span>
      </Link>

      <div className="mb-6 flex items-center gap-2.5">
        <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#1B202C] ring-1 ring-white/5">
          <MiuLearnLogo className="h-7 w-7" />
        </div>
        <span className="text-xl font-extrabold tracking-tight text-white">
          MiuLearn
        </span>
      </div>

      <div className="w-full max-w-md rounded-3xl border border-white/5 bg-[#1B202C] p-6 sm:p-8">
        <Outlet />
      </div>
    </div>
  );
}

export default AuthLayout;
