import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  AtSign,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  User,
} from 'lucide-react';
import { signUpWithEmail } from '../../services/supabase';
import { syncSupabaseSessionToLocal } from './authSession';
import { AuthCardHeader } from './components/AuthCardHeader';
import { SupabaseConfigBanner } from './components/SupabaseConfigBanner';

interface RegisterFieldErrors {
  lastName?: string;
  firstName?: string;
  username?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USERNAME_PATTERN = /^[a-zA-Z0-9._-]{3,24}$/;

export function RegisterPage() {
  const navigate = useNavigate();

  const [lastName, setLastName] = useState('');
  const [firstName, setFirstName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [fieldErrors, setFieldErrors] = useState<RegisterFieldErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [confirmEmailAddress, setConfirmEmailAddress] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const clearError = (key: keyof RegisterFieldErrors) => {
    if (fieldErrors[key]) {
      setFieldErrors((prev) => ({ ...prev, [key]: undefined }));
    }
  };

  const validate = (): boolean => {
    const errors: RegisterFieldErrors = {};

    if (!lastName.trim()) {
      errors.lastName = 'Vui lòng nhập họ.';
    }
    if (!firstName.trim()) {
      errors.firstName = 'Vui lòng nhập tên.';
    }
    if (!username.trim()) {
      errors.username = 'Vui lòng nhập tên đăng nhập.';
    } else if (!USERNAME_PATTERN.test(username.trim())) {
      errors.username = 'Dài 3–24 ký tự, chỉ gồm chữ, số, dấu chấm hoặc gạch dưới.';
    }

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      errors.email = 'Vui lòng nhập địa chỉ email.';
    } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
      errors.email = 'Địa chỉ email chưa đúng định dạng.';
    }

    if (!password) {
      errors.password = 'Vui lòng nhập mật khẩu.';
    } else if (password.length < 6) {
      errors.password = 'Mật khẩu cần tối thiểu 6 ký tự.';
    }

    if (!confirmPassword) {
      errors.confirmPassword = 'Vui lòng xác nhận lại mật khẩu.';
    } else if (confirmPassword !== password) {
      errors.confirmPassword = 'Mật khẩu xác nhận chưa khớp.';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    if (!validate()) return;

    setLoading(true);
    try {
      const result = await signUpWithEmail({
        email,
        password,
        firstName,
        lastName,
        username,
      });

      if (result.error) {
        setSubmitError(result.error);
        return;
      }

      if (result.needsEmailConfirmation) {
        setConfirmEmailAddress(email.trim().toLowerCase());
        return;
      }

      if (result.session) {
        syncSupabaseSessionToLocal(result.session);
        navigate('/');
        return;
      }

      setConfirmEmailAddress(email.trim().toLowerCase());
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <AuthCardHeader activeTab="register" />

      {confirmEmailAddress ? (
        <div className="space-y-4 py-2 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#2EC492]/20 text-[#2EC492]">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold text-white">
              Kiểm tra hộp thư của bạn!
            </h1>
            <p className="mt-1.5 text-sm leading-relaxed text-[#94A3B8]">
              MiuLearn đã gửi email xác nhận tới{' '}
              <strong className="text-white">{confirmEmailAddress}</strong>. Vui lòng mở
              liên kết trong hộp thư (hoặc thư mục Spam) để kích hoạt tài khoản trước khi
              đăng nhập.
            </p>
          </div>

          <Link
            to="/login"
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#3B82F6] py-3 text-sm font-bold text-white transition-colors hover:bg-[#2563EB]"
          >
            <span>Đi tới trang Đăng nhập</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      ) : (
        <>
          <div className="mb-4">
            <h1 className="text-2xl font-extrabold tracking-tight text-white">
              Tạo tài khoản MiuLearn
            </h1>
            <p className="mt-1 text-sm text-[#94A3B8]">
              Cá nhân hóa lộ trình ôn thi theo môn học, ngày thi và lịch rảnh.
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

          <form onSubmit={(e) => void handleSubmit(e)} noValidate className="space-y-3.5">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="reg-last-name"
                  className="mb-1.5 block text-xs font-semibold text-[#F8FAFC]"
                >
                  Họ
                </label>
                <div className="relative">
                  <User className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
                  <input
                    id="reg-last-name"
                    type="text"
                    autoComplete="family-name"
                    value={lastName}
                    onChange={(e) => {
                      setLastName(e.target.value);
                      clearError('lastName');
                    }}
                    placeholder="Nguyễn"
                    aria-invalid={Boolean(fieldErrors.lastName)}
                    className={`w-full rounded-xl border bg-[#0E1117] py-2.5 pr-3 pl-9 text-sm text-white placeholder:text-[#64748B] focus:outline-none ${
                      fieldErrors.lastName
                        ? 'border-[#F45D32] focus:border-[#F45D32]'
                        : 'border-white/10 focus:border-[#3B82F6]'
                    }`}
                  />
                </div>
                {fieldErrors.lastName && (
                  <p className="mt-1 text-xs font-medium text-[#F45D32]">
                    {fieldErrors.lastName}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="reg-first-name"
                  className="mb-1.5 block text-xs font-semibold text-[#F8FAFC]"
                >
                  Tên
                </label>
                <input
                  id="reg-first-name"
                  type="text"
                  autoComplete="given-name"
                  value={firstName}
                  onChange={(e) => {
                    setFirstName(e.target.value);
                    clearError('firstName');
                  }}
                  placeholder="Minh Anh"
                  aria-invalid={Boolean(fieldErrors.firstName)}
                  className={`w-full rounded-xl border bg-[#0E1117] px-3.5 py-2.5 text-sm text-white placeholder:text-[#64748B] focus:outline-none ${
                    fieldErrors.firstName
                      ? 'border-[#F45D32] focus:border-[#F45D32]'
                      : 'border-white/10 focus:border-[#3B82F6]'
                  }`}
                />
                {fieldErrors.firstName && (
                  <p className="mt-1 text-xs font-medium text-[#F45D32]">
                    {fieldErrors.firstName}
                  </p>
                )}
              </div>
            </div>

            <div>
              <label
                htmlFor="reg-username"
                className="mb-1.5 block text-xs font-semibold text-[#F8FAFC]"
              >
                Username
              </label>
              <div className="relative">
                <AtSign className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
                <input
                  id="reg-username"
                  type="text"
                  autoComplete="username"
                  value={username}
                  onChange={(e) => {
                    setUsername(e.target.value);
                    clearError('username');
                  }}
                  placeholder="minhanh26"
                  aria-invalid={Boolean(fieldErrors.username)}
                  className={`w-full rounded-xl border bg-[#0E1117] py-2.5 pr-3.5 pl-10 text-sm text-white placeholder:text-[#64748B] focus:outline-none ${
                    fieldErrors.username
                      ? 'border-[#F45D32] focus:border-[#F45D32]'
                      : 'border-white/10 focus:border-[#3B82F6]'
                  }`}
                />
              </div>
              {fieldErrors.username && (
                <p className="mt-1 text-xs font-medium text-[#F45D32]">
                  {fieldErrors.username}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="reg-email"
                className="mb-1.5 block text-xs font-semibold text-[#F8FAFC]"
              >
                Email
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
                <input
                  id="reg-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    clearError('email');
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
              <label
                htmlFor="reg-password"
                className="mb-1.5 block text-xs font-semibold text-[#F8FAFC]"
              >
                Mật khẩu
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
                <input
                  id="reg-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    clearError('password');
                  }}
                  placeholder="Tối thiểu 6 ký tự"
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
              {fieldErrors.password ? (
                <p className="mt-1 text-xs font-medium text-[#F45D32]">
                  {fieldErrors.password}
                </p>
              ) : (
                <p className="mt-1 text-[11px] text-[#94A3B8]">
                  Tối thiểu 6 ký tự — bảo mật riêng tiến độ học theo tài khoản.
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="reg-confirm-password"
                className="mb-1.5 block text-xs font-semibold text-[#F8FAFC]"
              >
                Xác nhận mật khẩu
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
                <input
                  id="reg-confirm-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    clearError('confirmPassword');
                  }}
                  placeholder="Nhập lại mật khẩu"
                  aria-invalid={Boolean(fieldErrors.confirmPassword)}
                  className={`w-full rounded-xl border bg-[#0E1117] py-2.5 pr-3.5 pl-10 text-sm text-white placeholder:text-[#64748B] focus:outline-none ${
                    fieldErrors.confirmPassword
                      ? 'border-[#F45D32] focus:border-[#F45D32]'
                      : 'border-white/10 focus:border-[#3B82F6]'
                  }`}
                />
              </div>
              {fieldErrors.confirmPassword && (
                <p className="mt-1 text-xs font-medium text-[#F45D32]">
                  {fieldErrors.confirmPassword}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#3B82F6] py-3 text-sm font-bold text-white transition-colors hover:bg-[#2563EB] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Đang tạo tài khoản...</span>
                </>
              ) : (
                <>
                  <span>Đăng ký</span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>

            <p className="pt-1 text-center text-sm text-[#94A3B8]">
              Đã có tài khoản?{' '}
              <Link to="/login" className="font-bold text-[#3B82F6] hover:underline">
                Đăng nhập
              </Link>
            </p>
          </form>
        </>
      )}
    </div>
  );
}

export default RegisterPage;
