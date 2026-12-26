import { Link } from 'react-router-dom';
import { ArrowLeft, LogIn, SlidersHorizontal } from 'lucide-react';

export function OnboardingPage() {
  return (
    <div className="flex min-h-[72vh] flex-col items-center justify-center rounded-3xl border-2 border-dashed border-white/15 bg-[#1B202C]/50 p-8 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FCD34D]/15 text-[#FCD34D] ring-1 ring-[#FCD34D]/30">
        <SlidersHorizontal className="h-7 w-7" />
      </div>
      <h1 className="text-2xl font-bold text-white">
        Khảo sát cá nhân (Placeholder)
      </h1>
      <p className="mt-2 max-w-md text-sm text-[#94A3B8]">
        Trang khảo sát đầu vào & lịch rảnh (năm học, mục tiêu điểm, nhịp học, quỹ giờ T2–CN) — nội dung đang được phát triển.
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-xl bg-[#3B82F6] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#2563EB]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Về Tổng quan</span>
        </Link>
        <Link
          to="/login"
          className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-[#0E1117] px-5 py-2.5 text-sm font-semibold text-[#F8FAFC] transition-colors hover:bg-white/5"
        >
          <LogIn className="h-4 w-4 text-[#82ABFF]" />
          <span>Đi tới Đăng nhập</span>
        </Link>
      </div>
    </div>
  );
}

export default OnboardingPage;
