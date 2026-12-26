import {
  createClient,
  type AuthChangeEvent,
  type Session,
  type SupabaseClient,
  type User,
} from '@supabase/supabase-js';
import type { StudyPlanRecord } from '../types/study';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

const LOCAL_STORAGE_KEY = 'minihack_latest_study_plan';

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const supabaseClient: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl!, supabaseAnonKey!)
  : null;

/**
 * Lưu kế hoạch học tập vào bảng `study_plans` trên Supabase (cột jsonb `course_data`, `schedule_days`).
 * Nếu chưa cấu hình biến môi trường Supabase, tự động fallback lưu vào localStorage để app không lỗi.
 */
export async function saveStudyPlan(
  plan: StudyPlanRecord
): Promise<{ data: StudyPlanRecord | null; error: string | null; source: 'supabase' | 'local' }> {
  const payload: StudyPlanRecord = {
    ...plan,
    updated_at: new Date().toISOString(),
  };

  // Luôn lưu bản sao vào localStorage để phòng hờ mất mạng lúc demo
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Bỏ qua nếu trình duyệt chặn localStorage
  }

  if (!supabaseClient) {
    return { data: payload, error: null, source: 'local' };
  }

  try {
    const { data, error } = await supabaseClient
      .from('study_plans')
      .upsert(payload)
      .select()
      .single();

    if (error) {
      return { data: payload, error: error.message, source: 'local' };
    }

    return { data: data as StudyPlanRecord, error: null, source: 'supabase' };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown Supabase error';
    return { data: payload, error: message, source: 'local' };
  }
}

/**
 * Tải kế hoạch học tập mới nhất từ bảng `study_plans`.
 * Tự động fallback đọc từ localStorage nếu chưa cấu hình Supabase hoặc có lỗi kết nối.
 */
export async function loadLatestStudyPlan(): Promise<{
  data: StudyPlanRecord | null;
  error: string | null;
  source: 'supabase' | 'local';
}> {
  const readFromLocal = (): StudyPlanRecord | null => {
    try {
      const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as StudyPlanRecord) : null;
    } catch {
      return null;
    }
  };

  if (!supabaseClient) {
    return { data: readFromLocal(), error: null, source: 'local' };
  }

  try {
    const { data, error } = await supabaseClient
      .from('study_plans')
      .select('*')
      .order('updated_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (error) {
      return { data: readFromLocal(), error: error.message, source: 'local' };
    }

    return {
      data: (data as StudyPlanRecord | null) ?? readFromLocal(),
      error: null,
      source: data ? 'supabase' : 'local',
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown Supabase error';
    return { data: readFromLocal(), error: message, source: 'local' };
  }
}

export interface SupabaseSignUpParams {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  username: string;
}

export interface SupabaseAuthActionResult {
  user: User | null;
  session: Session | null;
  needsEmailConfirmation: boolean;
  error: string | null;
}

export function translateSupabaseAuthError(message: string): string {
  const lower = message.toLowerCase();
  if (lower.includes('invalid login credentials')) {
    return 'Email hoặc mật khẩu chưa chính xác. Vui lòng kiểm tra lại.';
  }
  if (lower.includes('email not confirmed')) {
    return 'Email chưa được xác nhận. Vui lòng kiểm tra hộp thư để kích hoạt tài khoản.';
  }
  if (lower.includes('user already registered') || lower.includes('already been registered')) {
    return 'Email này đã được đăng ký. Hãy chuyển sang trang Đăng nhập.';
  }
  if (lower.includes('password should be at least') || lower.includes('weak password')) {
    return 'Mật khẩu cần tối thiểu 6 ký tự theo yêu cầu bảo mật.';
  }
  if (lower.includes('unable to validate email') || lower.includes('invalid email')) {
    return 'Địa chỉ email không hợp lệ.';
  }
  if (lower.includes('rate limit') || lower.includes('too many requests')) {
    return 'Bạn thao tác quá nhanh. Vui lòng đợi một lát rồi thử lại.';
  }
  if (lower.includes('provider is not enabled') || lower.includes('unsupported provider')) {
    return 'Nhà cung cấp đăng nhập Google chưa được bật trên dự án Supabase này.';
  }
  if (lower.includes('fetch') || lower.includes('network')) {
    return 'Không thể kết nối tới Supabase. Vui lòng kiểm tra mạng hoặc cấu hình .env.';
  }
  return message;
}

export async function signUpWithEmail(
  params: SupabaseSignUpParams,
): Promise<SupabaseAuthActionResult> {
  if (!supabaseClient) {
    return {
      user: null,
      session: null,
      needsEmailConfirmation: false,
      error: 'Chưa cấu hình VITE_SUPABASE_URL và VITE_SUPABASE_ANON_KEY trong file .env.',
    };
  }

  const firstName = params.firstName.trim();
  const lastName = params.lastName.trim();
  const fullName = `${lastName} ${firstName}`.trim();
  const username = params.username.trim().toLowerCase();
  const email = params.email.trim().toLowerCase();

  try {
    const { data, error } = await supabaseClient.auth.signUp({
      email,
      password: params.password,
      options: {
        data: {
          first_name: firstName,
          last_name: lastName,
          full_name: fullName,
          username,
        },
      },
    });

    if (error) {
      return {
        user: null,
        session: null,
        needsEmailConfirmation: false,
        error: translateSupabaseAuthError(error.message),
      };
    }

    return {
      user: data.user,
      session: data.session,
      needsEmailConfirmation: Boolean(data.user && !data.session),
      error: null,
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Lỗi kết nối Supabase.';
    return {
      user: null,
      session: null,
      needsEmailConfirmation: false,
      error: translateSupabaseAuthError(msg),
    };
  }
}

export async function signInWithEmail(
  email: string,
  password: string,
): Promise<SupabaseAuthActionResult> {
  if (!supabaseClient) {
    return {
      user: null,
      session: null,
      needsEmailConfirmation: false,
      error: 'Chưa cấu hình VITE_SUPABASE_URL và VITE_SUPABASE_ANON_KEY trong file .env.',
    };
  }

  try {
    const { data, error } = await supabaseClient.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password,
    });

    if (error) {
      return {
        user: null,
        session: null,
        needsEmailConfirmation: false,
        error: translateSupabaseAuthError(error.message),
      };
    }

    return {
      user: data.user,
      session: data.session,
      needsEmailConfirmation: false,
      error: null,
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Lỗi kết nối Supabase.';
    return {
      user: null,
      session: null,
      needsEmailConfirmation: false,
      error: translateSupabaseAuthError(msg),
    };
  }
}

export async function signInWithGoogle(): Promise<{ error: string | null }> {
  if (!supabaseClient) {
    return {
      error: 'Chưa cấu hình VITE_SUPABASE_URL và VITE_SUPABASE_ANON_KEY trong file .env.',
    };
  }

  try {
    const { error } = await supabaseClient.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: window.location.origin,
      },
    });
    return { error: error ? translateSupabaseAuthError(error.message) : null };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Không thể đăng nhập bằng Google.';
    return { error: translateSupabaseAuthError(msg) };
  }
}

export async function getCurrentAuthSession(): Promise<Session | null> {
  if (!supabaseClient) return null;
  try {
    const { data } = await supabaseClient.auth.getSession();
    return data.session ?? null;
  } catch {
    return null;
  }
}

export function subscribeAuthStateChange(
  callback: (event: AuthChangeEvent, session: Session | null) => void,
): () => void {
  if (!supabaseClient) return () => {};
  const { data } = supabaseClient.auth.onAuthStateChange(callback);
  return () => data.subscription.unsubscribe();
}

export async function signOutAuth(): Promise<{ error: string | null }> {
  if (!supabaseClient) return { error: null };
  try {
    const { error } = await supabaseClient.auth.signOut();
    return { error: error ? translateSupabaseAuthError(error.message) : null };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Không thể đăng xuất lúc này.';
    return { error: translateSupabaseAuthError(msg) };
  }
}
