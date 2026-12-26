import { Link } from 'react-router-dom';

export function RegisterPage() {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-700 p-8 text-center">
      <h1 className="text-xl font-semibold text-[#F8FAFC]">
        Đăng ký (Placeholder)
      </h1>
      <p className="mt-2 text-sm text-[#94A3B8]">
        Dev phụ trách Auth code trong thư mục{' '}
        <code className="rounded bg-[#12151E] px-1.5 py-0.5 text-blue-400">
          src/pages/auth/
        </code>
      </p>
      <p className="mt-5 text-sm text-[#94A3B8]">
        Đã có tài khoản?{' '}
        <Link
          to="/login"
          className="font-medium text-blue-400 hover:text-blue-300 hover:underline"
        >
          Đăng nhập
        </Link>
      </p>
    </div>
  );
}

export default RegisterPage;
