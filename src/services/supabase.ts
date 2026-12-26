import { createClient, type SupabaseClient } from '@supabase/supabase-js';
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
