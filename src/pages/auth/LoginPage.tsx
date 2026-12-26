import { Link } from 'react-router-dom';

export function LoginPage() {
  return (
    <div className="flex flex-col items-center justify-center rounded-3xl border-2 border-dashed border-white/15 bg-[#0E1117]/60 p-8 text-center">
      <h1 className="text-xl font-bold text-white">
        Đăng nhập (Placeholder)
      </h1>
      <p className="mt-2 text-sm text-[#94A3B8]">
        Dev phụ trách Auth code trong thư mục{' '}
        <code className="rounded-lg bg-[#1B202C] px-2 py-0.5 text-[#3B82F6]">
          src/pages/auth/
        </code>
      </p>
      <p className="mt-5 text-sm text-[#94A3B8]">
        Chưa có tài khoản?{' '}
        <Link
          to="/register"
          className="font-semibold text-[#3B82F6] hover:underline"
        >
          Đăng ký ngay
        </Link>
      </p>
    </div>
  );
}

export default LoginPage;
