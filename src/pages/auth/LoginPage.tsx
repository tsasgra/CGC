import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Eye,
  EyeOff,
  Info,
  Loader2,
  Lock,
  Mail,
  Sparkles,
} from 'lucide-react';
import {
  signInWithEmail,
  signInWithGoogle,
} from '../../services/supabase';
import {
  startDemoAuthSession,
  syncSupabaseSessionToLocal,
} from './authSession';
import { AuthCardHeader } from './components/AuthCardHeader';
import { SupabaseConfigBanner } from './components/SupabaseConfigBanner';

interface LoginFieldErrors {
  email?: string;
  password?: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function GoogleMark() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true">
      <path
        fill="#EA4335"
        d="M12 10.2v3.9h5.4c-.2 1.2-.9 2.3-2 3l3.2 2.5c1.9-1.7 3-4.3 3-7.4 0-.7-.1-1.4-.2-2H12z"
      />
      <path
        fill="#34A853"
        d="M12 22c2.7 0 5-.9 6.6-2.4l-3.2-2.5c-.9.6-2 1-3.4 1-2.6 0-4.9-1.8-5.7-4.2l-3.3 2.6C4.7 19.8 8.1 22 12 22z"
      />
      <path
        fill="#FBBC05"
        d="M6.3 13.9c-.2-.6-.3-1.2-.3-1.9s.1-1.3.3-1.9L3 7.5C2.4 8.8 2 10.4 2 12s.4 3.2 1 4.5l3.3-2.6z"
      />
      <path
        fill="#4285F4"
        d="M12 5.9c1.5 0 2.8.5 3.8 1.5l2.8-2.8C17 3 14.7 2 12 2 8.1 2 4.7 4.2 3 7.5l3.3 2.6C7.1 7.7 9.4 5.9 12 5.9z"
      />
    </svg>
  );
}

export function LoginPage() {
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [fieldErrors, setFieldErrors] = useState<LoginFieldErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [forgotNotice, setForgotNotice] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const validate = (): boolean => {
    const errors: LoginFieldErrors = {};
    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      errors.email = 'Vui lòng nhập địa chỉ email.';
    } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
      errors.email = 'Email chưa đúng định dạng (ví dụ: minhanh@example.com).';
    }

    if (!password) {
      errors.password = 'Vui lòng nhập mật khẩu.';
    } else if (password.length < 6) {
      errors.password = 'Mật khẩu cần tối thiểu 6 ký tự.';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    setForgotNotice(null);

    if (!validate()) return;

    setLoading(true);
    try {
      const result = await signInWithEmail(email, password);
      if (result.error || !result.session) {
        setSubmitError(result.error ?? 'Đăng nhập chưa thành công. Vui lòng thử lại.');
        return;
      }
      syncSupabaseSessionToLocal(result.session);
      navigate('/');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setSubmitError(null);
    setForgotNotice(null);
    setGoogleLoading(true);
    try {
      const { error } = await signInWithGoogle();
      if (error) {
        setSubmitError(error);
      }
    } finally {
      setGoogleLoading(false);
    }
  };

  const handleDemoAccess = () => {
    startDemoAuthSession();
    navigate('/');
  };

  return (
    <div>
      <AuthCardHeader activeTab="login" />

      <div className="mb-5">
        <h1 className="text-2xl font-extrabold tracking-tight text-white">
          Chào mừng bạn trở lại!
        </h1>
        <p className="mt-1 text-sm text-[#94A3B8]">
          Đăng nhập để tiếp tục lộ trình ôn thi và giữ chuỗi ngày học.
        </p>
      </div>

      <SupabaseConfigBanner />

      {submitError && (
        <div
          role="alert"
          className="mb-4 flex items-start gap-2 rounded-xl border border-[#F45D32]/40 bg-[#F45D32]/10 px-3.5 py-2.5 text-xs font-medium text-[#FFD1B8]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#F45D32]" />
          <span>{submitError}</span>
        </div>
      )}

      {forgotNotice && (
        <div
          role="status"
          className="mb-4 flex items-start gap-2 rounded-xl border border-[#3B82F6]/40 bg-[#3B82F6]/10 px-3.5 py-2.5 text-xs font-medium text-[#BFDBFE]"
        >
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#60A5FA]" />
          <span>{forgotNotice}</span>
        </div>
      )}

      <form onSubmit={(e) => void handleSubmit(e)} noValidate className="space-y-4">
        <div>
          <label
            htmlFor="login-email"
            className="mb-1.5 block text-xs font-semibold text-[#F8FAFC]"
          >
            Email
          </label>
          <div className="relative">
            <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: undefined }));
              }}
              placeholder="minhanh@example.com"
              aria-invalid={Boolean(fieldErrors.email)}
              className={`w-full rounded-xl border bg-[#0E1117] py-2.5 pr-3.5 pl-10 text-sm text-white placeholder:text-[#64748B] focus:outline-none ${
                fieldErrors.email
                  ? 'border-[#F45D32] focus:border-[#F45D32]'
                  : 'border-white/10 focus:border-[#3B82F6]'
              }`}
            />
          </div>
          {fieldErrors.email && (
            <p className="mt-1 text-xs font-medium text-[#F45D32]">{fieldErrors.email}</p>
          )}
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <label
              htmlFor="login-password"
              className="text-xs font-semibold text-[#F8FAFC]"
            >
              Mật khẩu
            </label>
            <button
              type="button"
              onClick={() => {
                setSubmitError(null);
                setForgotNotice('Tính năng đang phát triển.');
              }}
              className="text-xs font-semibold text-[#60A5FA] hover:underline"
            >
              Quên mật khẩu?
            </button>
          </div>
          <div className="relative">
            <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
            <input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (fieldErrors.password) {
                  setFieldErrors((prev) => ({ ...prev, password: undefined }));
                }
              }}
              placeholder="••••••••"
              aria-invalid={Boolean(fieldErrors.password)}
              className={`w-full rounded-xl border bg-[#0E1117] py-2.5 pr-10 pl-10 text-sm text-white placeholder:text-[#64748B] focus:outline-none ${
                fieldErrors.password
                  ? 'border-[#F45D32] focus:border-[#F45D32]'
                  : 'border-white/10 focus:border-[#3B82F6]'
              }`}
            />
            <button
              type="button"
              aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute top-1/2 right-3 -translate-y-1/2 text-[#64748B] transition-colors hover:text-white"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          {fieldErrors.password && (
            <p className="mt-1 text-xs font-medium text-[#F45D32]">{fieldErrors.password}</p>
          )}
        </div>

        <button
          type="submit"
          disabled={loading || googleLoading}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#3B82F6] py-3 text-sm font-bold text-white transition-colors hover:bg-[#2563EB] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Đang đăng nhập...</span>
            </>
          ) : (
            <>
              <span>Đăng nhập</span>
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>

        <div className="flex items-center gap-3 py-0.5">
          <span className="h-px flex-1 bg-white/10" />
          <span className="text-xs font-medium text-[#94A3B8]">hoặc</span>
          <span className="h-px flex-1 bg-white/10" />
        </div>

        <div className="space-y-2.5">
          <button
            type="button"
            disabled={loading || googleLoading}
            onClick={() => void handleGoogleSignIn()}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-[#0E1117] py-2.5 text-sm font-semibold text-[#F8FAFC] transition-colors hover:border-white/20 hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {googleLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <GoogleMark />
            )}
            <span>Tiếp tục với Google</span>
          </button>

          <button
            type="button"
            onClick={handleDemoAccess}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-[#0E1117] py-2.5 text-sm font-semibold text-[#CBD5E1] transition-colors hover:border-white/20 hover:bg-white/5 hover:text-white"
          >
            <Sparkles className="h-4 w-4 text-[#FCD34D]" />
            <span>Xem thử dữ liệu mẫu (Minh Anh)</span>
          </button>
        </div>

        <p className="pt-1 text-center text-sm text-[#94A3B8]">
          Chưa có tài khoản?{' '}
          <Link to="/register" className="font-bold text-[#3B82F6] hover:underline">
            Đăng ký ngay
          </Link>
        </p>
      </form>
    </div>
  );
}

export default LoginPage;
