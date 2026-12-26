import { Link, Outlet } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export function AuthLayout() {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center bg-[#0B0D14] px-4 py-12 text-[#F8FAFC]">
      <Link
        to="/"
        className="absolute top-6 left-6 inline-flex items-center gap-1.5 rounded-lg border border-[#1F2433] bg-[#12151E] px-3 py-1.5 text-xs font-medium text-[#94A3B8] transition-colors hover:bg-white/5 hover:text-[#F8FAFC]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Về trang chủ</span>
      </Link>

      <div className="w-full max-w-md">
        <Outlet />
      </div>
    </div>
  );
}

export default AuthLayout;
