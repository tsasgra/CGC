import { Link } from 'react-router-dom';
import { ArrowRight, LogIn } from 'lucide-react';

export function LoginPage() {
  return (
    <div className="flex flex-col items-center justify-center rounded-3xl border-2 border-dashed border-white/15 bg-[#0E1117]/60 p-6 text-center sm:p-8">
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#3B82F6]/15 text-[#3B82F6]">
        <LogIn className="h-6 w-6" />
      </div>
      <h1 className="text-xl font-bold text-white">Đăng nhập (Placeholder)</h1>
      <p className="mt-2 text-sm text-[#94A3B8]">
        Dev phụ trách Auth code trong{' '}
        <code className="rounded-lg bg-[#1B202C] px-2 py-0.5 text-[#3B82F6]">
          src/pages/auth/
        </code>
      </p>

      <div className="mt-4 w-full rounded-2xl border border-white/5 bg-[#1B202C]/70 p-3.5 text-left text-xs text-[#CBD5E1]">
        <p className="font-semibold text-white">Các trường theo đặc tả:</p>
        <ul className="mt-1.5 list-disc space-y-1 pl-4 text-[#94A3B8]">
          <li>Username / Email</li>
          <li>Mật khẩu</li>
          <li>Quên mật khẩu (làm sau)</li>
        </ul>
      </div>

      <Link
        to="/"
        className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#3B82F6] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#2563EB]"
      >
        <span>Vào Dashboard (Demo)</span>
        <ArrowRight className="h-4 w-4" />
      </Link>

      <p className="mt-4 text-sm text-[#94A3B8]">
        Chưa có tài khoản?{' '}
        <Link to="/register" className="font-semibold text-[#3B82F6] hover:underline">
          Đăng ký ngay
        </Link>
      </p>
    </div>
  );
}

export default LoginPage;
