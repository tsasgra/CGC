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
import { ApiError, authApi } from '../../services/api';
import {
  startBackendDemoSession,
  syncBackendUserToLocal,
} from './authSession';
import { AuthCardHeader } from './components/AuthCardHeader';
import { SupabaseConfigBanner } from './components/SupabaseConfigBanner';

interface LoginFieldErrors {
  identifier?: string;
  password?: string;
}

export function LoginPage() {
  const navigate = useNavigate();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [fieldErrors, setFieldErrors] = useState<LoginFieldErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [forgotNotice, setForgotNotice] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [demoLoading, setDemoLoading] = useState(false);
  const [forgotLoading, setForgotLoading] = useState(false);

  const validate = (): boolean => {
    const errors: LoginFieldErrors = {};
    const trimmed = identifier.trim();

    if (!trimmed) {
      errors.identifier = 'Vui lòng nhập email hoặc username.';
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
      const res = await authApi.login({
        identifier: identifier.trim(),
        password,
      });
      syncBackendUserToLocal(res.user, res.accessToken, 'backend');
      if (!res.user.onboardingCompleted) {
        navigate('/onboarding');
      } else {
        navigate('/');
      }
    } catch (err) {
      if (err instanceof ApiError) {
        setSubmitError(err.message);
      } else {
        setSubmitError('Đăng nhập chưa thành công. Vui lòng thử lại.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    setSubmitError(null);
    setForgotNotice(null);
    const trimmed = identifier.trim();
    if (!trimmed || !trimmed.includes('@')) {
      setForgotNotice('Vui lòng nhập địa chỉ email của bạn vào ô bên trên rồi bấm "Quên mật khẩu?".');
      return;
    }
    setForgotLoading(true);
    try {
      const res = await authApi.forgotPassword(trimmed);
      setForgotNotice(res.message || 'Nếu email tồn tại, hệ thống đã gửi hướng dẫn đặt lại mật khẩu.');
    } catch (err) {
      setSubmitError(err instanceof ApiError ? err.message : 'Không thể gửi yêu cầu khôi phục mật khẩu.');
    } finally {
      setForgotLoading(false);
    }
  };

  const handleDemoAccess = async () => {
    setSubmitError(null);
    setForgotNotice(null);
    setDemoLoading(true);
    try {
      await startBackendDemoSession();
      navigate('/');
    } catch (err) {
      setSubmitError(
        err instanceof ApiError
          ? err.message
          : 'Không thể khởi tạo phiên học thử từ Backend. Hãy kiểm tra Backend đang chạy.',
      );
    } finally {
      setDemoLoading(false);
    }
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
            htmlFor="login-identifier"
            className="mb-1.5 block text-xs font-semibold text-[#F8FAFC]"
          >
            Email hoặc Username
          </label>
          <div className="relative">
            <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
            <input
              id="login-identifier"
              type="text"
              autoComplete="username"
              value={identifier}
              onChange={(e) => {
                setIdentifier(e.target.value);
                if (fieldErrors.identifier) {
                  setFieldErrors((prev) => ({ ...prev, identifier: undefined }));
                }
              }}
              placeholder="minhanh@example.com hoặc minhanh26"
              aria-invalid={Boolean(fieldErrors.identifier)}
              className={`w-full rounded-xl border bg-[#0E1117] py-2.5 pr-3.5 pl-10 text-sm text-white placeholder:text-[#64748B] focus:outline-none ${
                fieldErrors.identifier
                  ? 'border-[#F45D32] focus:border-[#F45D32]'
                  : 'border-white/10 focus:border-[#3B82F6]'
              }`}
            />
          </div>
          {fieldErrors.identifier && (
            <p className="mt-1 text-xs font-medium text-[#F45D32]">{fieldErrors.identifier}</p>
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
              disabled={forgotLoading}
              onClick={() => void handleForgotPassword()}
              className="text-xs font-semibold text-[#60A5FA] hover:underline disabled:opacity-60"
            >
              {forgotLoading ? 'Đang gửi...' : 'Quên mật khẩu?'}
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
          disabled={loading || demoLoading}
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
            disabled={loading || demoLoading}
            onClick={() => void handleDemoAccess()}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-[#0E1117] py-2.5 text-sm font-semibold text-[#CBD5E1] transition-colors hover:border-white/20 hover:bg-white/5 hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
          >
            {demoLoading ? (
              <Loader2 className="h-4 w-4 animate-spin text-[#FCD34D]" />
            ) : (
              <Sparkles className="h-4 w-4 text-[#FCD34D]" />
            )}
            <span>
              {demoLoading ? 'Đang khởi tạo lộ trình mẫu...' : 'Bắt đầu học thử với lộ trình mẫu'}
            </span>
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
