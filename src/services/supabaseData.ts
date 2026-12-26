import { supabaseClient } from './supabase';
import type { CourseData } from '../types/study';

export const SUPABASE_DATA_UPDATED_EVENT = 'miulearn:supabase-data-updated';

export function emitSupabaseDataUpdated(): void {
  window.dispatchEvent(new CustomEvent(SUPABASE_DATA_UPDATED_EVENT));
}

export interface DbUserRow {
  id: string;
  display_name: string | null;
  username: string | null;
  email: string;
  avatar_url: string | null;
  current_streak: number;
  longest_streak: number;
  last_study_date: string | null;
}

export interface DbCourseRow {
  id: string;
  user_id: string;
  base_course_id: string | null;
  title: string;
  symbol: string | null;
  accent_color: string | null;
  exam_datetime: string | null;
  daily_study_minutes: number;
  goal_score: number;
  status: string;
}

export interface DbRoadmapTopicRow {
  id: string;
  course_id: string;
  syllabus_topic_key: string | null;
  chapter_id: string;
  chapter_code: string | null;
  chapter_title: string;
  chapter_order: number;
  topic_code: string | null;
  title: string;
  order_index: number;
  estimated_minutes: number;
  scheduled_date: string | null;
  status: 'pending' | 'in_progress' | 'needs_review' | 'completed' | 'skipped';
  overdue: boolean;
  reschedule_count: number;
  cached_summary?: Record<string, unknown> | null;
  completed_at: string | null;
}

export interface DbActivityLogRow {
  id: string;
  user_id: string;
  course_id: string | null;
  study_date: string;
  minutes_studied: number;
  topics_completed: number;
}

export interface DbNotificationRow {
  id: string;
  user_id: string;
  kind: string;
  title: string;
  body: string;
  target_path: string;
  is_read: boolean;
  created_at: string;
}

export interface LiveUserBundle {
  user: DbUserRow;
  courses: DbCourseRow[];
  topics: DbRoadmapTopicRow[];
  activityLogs: DbActivityLogRow[];
  notifications: DbNotificationRow[];
}

export function getLocalIsoDate(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function addDaysIso(isoDate: string, delta: number): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const next = new Date(y, m - 1, d + delta, 12, 0, 0);
  return getLocalIsoDate(next);
}

export function computeStreakFromDates(dates: string[]): {
  currentStreak: number;
  longestStreak: number;
  lastStudyDate: string | null;
} {
  const uniqueSorted = Array.from(new Set(dates)).sort();
  if (uniqueSorted.length === 0) {
    return { currentStreak: 0, longestStreak: 0, lastStudyDate: null };
  }

  const dateSet = new Set(uniqueSorted);
  const today = getLocalIsoDate();
  const yesterday = addDaysIso(today, -1);

  let currentStreak = 0;
  let cursor = dateSet.has(today) ? today : dateSet.has(yesterday) ? yesterday : '';
  while (cursor && dateSet.has(cursor)) {
    currentStreak += 1;
    cursor = addDaysIso(cursor, -1);
  }

  let longestStreak = 1;
  let run = 1;
  for (let i = 1; i < uniqueSorted.length; i++) {
    if (addDaysIso(uniqueSorted[i - 1], 1) === uniqueSorted[i]) {
      run += 1;
      if (run > longestStreak) longestStreak = run;
    } else {
      run = 1;
    }
  }

  return {
    currentStreak,
    longestStreak,
    lastStudyDate: uniqueSorted[uniqueSorted.length - 1],
  };
}

export async function getAuthenticatedUserId(): Promise<string | null> {
  if (!supabaseClient) return null;
  const { data } = await supabaseClient.auth.getUser();
  return data.user?.id ?? null;
}

export async function ensurePublicUserRow(): Promise<string | null> {
  if (!supabaseClient) return null;
  const { data } = await supabaseClient.auth.getUser();
  const authUser = data.user;
  if (!authUser) return null;

  const { data: existing } = await supabaseClient
    .from('users')
    .select('id')
    .eq('id', authUser.id)
    .maybeSingle();

  if (existing) return authUser.id;

  const meta = (authUser.user_metadata ?? {}) as Record<string, unknown>;
  const displayName =
    (typeof meta.full_name === 'string' && meta.full_name.trim()) ||
    (typeof meta.display_name === 'string' && meta.display_name.trim()) ||
    authUser.email?.split('@')[0] ||
    'Học viên';
  const usernameBase =
    (typeof meta.username === 'string' && meta.username.trim()) ||
    (authUser.email?.split('@')[0] ?? 'user').replace(/[^a-zA-Z0-9_]/g, '');

  await supabaseClient.from('users').upsert(
    {
      id: authUser.id,
      display_name: displayName,
      username: `${usernameBase}_${authUser.id.slice(0, 4)}`,
      email: authUser.email ?? `${authUser.id}@miulearn.local`,
      is_guest: false,
      onboarding_completed: true,
      current_streak: 0,
      longest_streak: 0,
    },
    { onConflict: 'id' }
  );

  return authUser.id;
}

export async function recalculateAndSyncUserStreak(uid: string): Promise<number> {
  if (!supabaseClient) return 0;
  const { data: logs } = await supabaseClient
    .from('study_activity_logs')
    .select('study_date')
    .eq('user_id', uid);

  const dates = (logs ?? []).map((r: { study_date: string }) => r.study_date);
  const { currentStreak, longestStreak, lastStudyDate } =
    computeStreakFromDates(dates);

  await supabaseClient
    .from('users')
    .update({
      current_streak: currentStreak,
      longest_streak: longestStreak,
      last_study_date: lastStudyDate,
      updated_at: new Date().toISOString(),
    })
    .eq('id', uid);

  return currentStreak;
}

export async function fetchLiveUserBundle(): Promise<LiveUserBundle | null> {
  if (!supabaseClient) return null;
  const { data: authData } = await supabaseClient.auth.getUser();
  const uid = authData.user?.id;
  if (!uid) return null;

  const [userRes, coursesRes, logsRes, notifsRes] = await Promise.all([
    supabaseClient
      .from('users')
      .select(
        'id, display_name, username, email, avatar_url, current_streak, longest_streak, last_study_date'
      )
      .eq('id', uid)
      .maybeSingle(),
    supabaseClient
      .from('courses')
      .select(
        'id, user_id, base_course_id, title, symbol, accent_color, exam_datetime, daily_study_minutes, goal_score, status'
      )
      .eq('user_id', uid)
      .order('created_at', { ascending: true }),
    supabaseClient
      .from('study_activity_logs')
      .select('id, user_id, course_id, study_date, minutes_studied, topics_completed')
      .eq('user_id', uid)
      .order('study_date', { ascending: false }),
    supabaseClient
      .from('notifications')
      .select('id, user_id, kind, title, body, target_path, is_read, created_at')
      .eq('user_id', uid)
      .order('created_at', { ascending: false }),
  ]);

  const courses = (coursesRes.data ?? []) as DbCourseRow[];
  const courseIds = courses.map((c) => c.id);

  let topics: DbRoadmapTopicRow[] = [];
  if (courseIds.length > 0) {
    const topicsRes = await supabaseClient
      .from('roadmap_topics')
      .select(
        'id, course_id, syllabus_topic_key, chapter_id, chapter_code, chapter_title, chapter_order, topic_code, title, order_index, estimated_minutes, scheduled_date, status, overdue, reschedule_count, cached_summary, completed_at'
      )
      .in('course_id', courseIds)
      .order('chapter_order', { ascending: true })
      .order('order_index', { ascending: true });
    topics = (topicsRes.data ?? []) as DbRoadmapTopicRow[];
  }

  const activityLogs = (logsRes.data ?? []) as DbActivityLogRow[];
  const computed = computeStreakFromDates(activityLogs.map((l) => l.study_date));

  const rawUser = userRes.data as DbUserRow | null;
  const user: DbUserRow = rawUser
    ? {
        ...rawUser,
        current_streak: computed.currentStreak,
        longest_streak: Math.max(rawUser.longest_streak || 0, computed.longestStreak),
        last_study_date: computed.lastStudyDate ?? rawUser.last_study_date,
      }
    : {
        id: uid,
        display_name:
          (authData.user?.user_metadata?.display_name as string | undefined) ||
          (authData.user?.user_metadata?.full_name as string | undefined) ||
          authData.user?.email?.split('@')[0] ||
          'Học viên',
        username: (authData.user?.user_metadata?.username as string | undefined) || null,
        email: authData.user?.email ?? '',
        avatar_url: null,
        current_streak: computed.currentStreak,
        longest_streak: computed.longestStreak,
        last_study_date: computed.lastStudyDate,
      };

  return {
    user,
    courses,
    topics,
    activityLogs,
    notifications: (notifsRes.data ?? []) as DbNotificationRow[],
  };
}

export async function toggleTodayStudyActivityInSupabase(
  courseId?: string
): Promise<{ studiedToday: boolean; currentStreak: number }> {
  if (!supabaseClient) return { studiedToday: false, currentStreak: 0 };
  const uid = await ensurePublicUserRow();
  if (!uid) return { studiedToday: false, currentStreak: 0 };

  const todayIso = getLocalIsoDate();
  const { data: existing } = await supabaseClient
    .from('study_activity_logs')
    .select('id')
    .eq('user_id', uid)
    .eq('study_date', todayIso)
    .maybeSingle();

  let studiedToday = false;
  if (existing) {
    await supabaseClient
      .from('study_activity_logs')
      .delete()
      .eq('id', existing.id);
    studiedToday = false;
  } else {
    await supabaseClient.from('study_activity_logs').insert({
      user_id: uid,
      course_id: courseId ?? null,
      study_date: todayIso,
      minutes_studied: 30,
      topics_completed: 1,
    });
    studiedToday = true;
  }

  const currentStreak = await recalculateAndSyncUserStreak(uid);
  emitSupabaseDataUpdated();
  return { studiedToday, currentStreak };
}

export async function updateCourseGoalScore(
  courseId: string,
  goalScore: number
): Promise<void> {
  if (!supabaseClient) return;
  await supabaseClient
    .from('courses')
    .update({ goal_score: goalScore, updated_at: new Date().toISOString() })
    .eq('id', courseId);
  emitSupabaseDataUpdated();
}

export async function updateCourseExamPlan(
  courseId: string,
  examIsoDate: string,
  dailyMinutes?: number
): Promise<void> {
  if (!supabaseClient) return;
  const patch: Record<string, unknown> = {
    exam_datetime: `${examIsoDate}T09:00:00Z`,
    updated_at: new Date().toISOString(),
  };
  if (dailyMinutes !== undefined) {
    patch.daily_study_minutes = dailyMinutes;
  }
  await supabaseClient.from('courses').update(patch).eq('id', courseId);
  emitSupabaseDataUpdated();
}

export async function deleteCourseFromSupabase(courseId: string): Promise<void> {
  if (!supabaseClient) return;
  await supabaseClient.from('courses').delete().eq('id', courseId);
  emitSupabaseDataUpdated();
}

export async function uploadCourseDocumentToStorage(
  courseId: string,
  file: File
): Promise<string | null> {
  if (!supabaseClient) return null;
  const uid = await ensurePublicUserRow();
  if (!uid) return null;

  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const storagePath = `${uid}/${courseId}/${Date.now()}_${safeName}`;

  const { error: uploadErr } = await supabaseClient.storage
    .from('private-docs')
    .upload(storagePath, file, { upsert: true });

  if (uploadErr) {
    console.warn('[supabaseData] Storage upload skipped:', uploadErr.message);
    return null;
  }

  await supabaseClient.from('course_documents').insert({
    course_id: courseId,
    file_name: file.name,
    mime_type: file.type || 'application/pdf',
    file_size_bytes: file.size,
    storage_path: storagePath,
    role: 'supplementary',
    processing_status: 'completed',
  });

  return storagePath;
}

export async function createCourseInSupabase(params: {
  course: CourseData;
  examIsoDate: string;
  dailyMinutes: number;
  checkedLessonIds: Record<string, boolean>;
  uploadedFile?: File | null;
}): Promise<DbCourseRow | null> {
  if (!supabaseClient) return null;
  const uid = await ensurePublicUserRow();
  if (!uid) return null;

  const lower = params.course.title.toLowerCase();
  const isAlgebra = lower.includes('đại số');
  const isCalculus = lower.includes('giải tích');
  const symbol = isAlgebra ? 'Σ' : isCalculus ? '∫' : '✦';
  const accentColor = isAlgebra ? '#9B6BFF' : isCalculus ? '#2EC492' : '#4A78FF';

  const { data: insertedCourse, error } = await supabaseClient
    .from('courses')
    .insert({
      user_id: uid,
      title: params.course.title,
      symbol,
      accent_color: accentColor,
      mode: params.course.aiGenerated ? 'private_only' : 'shared_only',
      exam_datetime: `${params.examIsoDate}T09:00:00Z`,
      daily_study_minutes: params.dailyMinutes,
      goal_score: 8.0,
      strategy: 'normal',
      is_demo: false,
      status: 'active',
    })
    .select(
      'id, user_id, base_course_id, title, symbol, accent_color, exam_datetime, daily_study_minutes, goal_score, status'
    )
    .single();

  if (error || !insertedCourse) {
    console.error('[supabaseData] Failed to create course:', error);
    return null;
  }

  const todayIso = getLocalIsoDate();
  const examDiffDays = Math.max(
    2,
    Math.round(
      (new Date(`${params.examIsoDate}T12:00:00`).getTime() -
        new Date(`${todayIso}T12:00:00`).getTime()) /
        86_400_000
    )
  );
  const studySpanDays = Math.max(1, examDiffDays - 1);

  const flatLessons = params.course.chapters.flatMap((ch, chIdx) =>
    ch.lessons.map((lesson, lIdx) => ({ ch, chIdx, lesson, lIdx }))
  );
  const pendingLessonsCount = flatLessons.filter(
    ({ lesson }) => !params.checkedLessonIds[lesson.id]
  ).length;

  let pendingCursor = 0;
  const topicRows = flatLessons.map(({ ch, chIdx, lesson, lIdx }, idx) => {
    const done = Boolean(params.checkedLessonIds[lesson.id]);
    let schedIso = todayIso;
    if (!done && pendingLessonsCount > 0) {
      const offset = Math.floor(
        (pendingCursor / Math.max(1, pendingLessonsCount)) * studySpanDays
      );
      schedIso = addDaysIso(todayIso, offset);
      pendingCursor += 1;
    }

    return {
      course_id: insertedCourse.id,
      syllabus_topic_key: lesson.id,
      chapter_id: ch.id,
      chapter_code: `C${chIdx + 1}`,
      chapter_title: ch.title,
      chapter_order: chIdx + 1,
      topic_code: `${chIdx + 1}.${lIdx + 1}`,
      title: lesson.title,
      order_index: idx + 1,
      estimated_minutes: lesson.baseMinutes || 35,
      scheduled_date: schedIso,
      status: done ? 'completed' : 'pending',
      overdue: false,
      completed_at: done ? new Date().toISOString() : null,
    };
  });

  if (topicRows.length > 0) {
    await supabaseClient.from('roadmap_topics').insert(topicRows);
  }

  if (params.uploadedFile) {
    await uploadCourseDocumentToStorage(insertedCourse.id, params.uploadedFile);
  }

  await supabaseClient.from('notifications').insert({
    user_id: uid,
    kind: 'ai-ready',
    title: `Đã tạo lộ trình môn ${params.course.title}`,
    body: `Hệ thống đã sắp xếp ${topicRows.length} chủ đề (${params.dailyMinutes} phút/ngày) trước ngày thi ${params.examIsoDate}.`,
    target_path: `/roadmap?courseId=${insertedCourse.id}`,
    is_read: false,
  });

  emitSupabaseDataUpdated();
  return insertedCourse as DbCourseRow;
}

export async function completeTopicInSupabase(
  topicKeyOrId: string,
  estimatedMinutes = 40,
  courseId?: string
): Promise<void> {
  if (!supabaseClient) return;
  const uid = await ensurePublicUserRow();
  if (!uid) return;

  const isUuid =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      topicKeyOrId
    );

  const query = supabaseClient.from('roadmap_topics').update({
    status: 'completed',
    overdue: false,
    completed_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  });

  if (isUuid) {
    await query.eq('id', topicKeyOrId);
  } else {
    await query.eq('syllabus_topic_key', topicKeyOrId);
  }

  const todayIso = getLocalIsoDate();
  const { data: existingLog } = await supabaseClient
    .from('study_activity_logs')
    .select('id, minutes_studied, topics_completed')
    .eq('user_id', uid)
    .eq('study_date', todayIso)
    .maybeSingle();

  if (existingLog) {
    await supabaseClient
      .from('study_activity_logs')
      .update({
        minutes_studied: (existingLog.minutes_studied || 0) + estimatedMinutes,
        topics_completed: (existingLog.topics_completed || 0) + 1,
      })
      .eq('id', existingLog.id);
  } else {
    await supabaseClient.from('study_activity_logs').insert({
      user_id: uid,
      course_id: courseId ?? null,
      study_date: todayIso,
      minutes_studied: estimatedMinutes,
      topics_completed: 1,
    });
  }

  await recalculateAndSyncUserStreak(uid);
  emitSupabaseDataUpdated();
}

export async function rescheduleTopicToLightestFutureDay(
  courseId: string,
  topicId: string
): Promise<string | null> {
  if (!supabaseClient) return null;
  const uid = await getAuthenticatedUserId();
  if (!uid) return null;

  const [courseRes, topicsRes] = await Promise.all([
    supabaseClient
      .from('courses')
      .select('id, title, exam_datetime')
      .eq('id', courseId)
      .maybeSingle(),
    supabaseClient
      .from('roadmap_topics')
      .select('id, title, scheduled_date, estimated_minutes, status, reschedule_count')
      .eq('course_id', courseId),
  ]);

  const topics = (topicsRes.data ?? []) as Array<{
    id: string;
    title: string;
    scheduled_date: string | null;
    estimated_minutes: number;
    status: string;
    reschedule_count: number;
  }>;

  const target = topics.find((t) => t.id === topicId);
  if (!target) return null;

  const todayIso = getLocalIsoDate();
  const examIso = courseRes.data?.exam_datetime
    ? String(courseRes.data.exam_datetime).slice(0, 10)
    : addDaysIso(todayIso, 14);

  // Build load map for candidate future days [tomorrow .. min(examDate - 1, today + 14)]
  const loadByDate = new Map<string, number>();
  for (let offset = 1; offset <= 14; offset++) {
    const candidate = addDaysIso(todayIso, offset);
    if (candidate >= examIso) break;
    loadByDate.set(candidate, 0);
  }
  if (loadByDate.size === 0) {
    loadByDate.set(addDaysIso(todayIso, 1), 0);
  }

  for (const t of topics) {
    if (
      t.id !== topicId &&
      t.status !== 'completed' &&
      t.scheduled_date &&
      loadByDate.has(t.scheduled_date)
    ) {
      loadByDate.set(
        t.scheduled_date,
        (loadByDate.get(t.scheduled_date) ?? 0) + (t.estimated_minutes || 35)
      );
    }
  }

  let bestDate = addDaysIso(todayIso, 1);
  let lowestMinutes = Number.POSITIVE_INFINITY;
  for (const [dateStr, mins] of loadByDate.entries()) {
    if (mins < lowestMinutes) {
      lowestMinutes = mins;
      bestDate = dateStr;
    }
  }

  await supabaseClient
    .from('roadmap_topics')
    .update({
      scheduled_date: bestDate,
      reschedule_count: (target.reschedule_count || 0) + 1,
      overdue: false,
      updated_at: new Date().toISOString(),
    })
    .eq('id', topicId);

  await supabaseClient.from('notifications').insert({
    user_id: uid,
    kind: 'makeup-added',
    title: `Đã xếp lịch Bù bài: ${target.title}`,
    body: `Bài học đã được dời sang ngày ${bestDate.split('-').reverse().join('/')} (ngày trống nhất trong lịch) mà không ảnh hưởng ngày tổng ôn.`,
    target_path: `/roadmap?courseId=${courseId}`,
    is_read: false,
  });

  emitSupabaseDataUpdated();
  return bestDate;
}

export async function recordPracticeActivityInSupabase(params: {
  courseId?: string;
  examTitle: string;
  scorePercent: number;
  minutesSpent?: number;
}): Promise<void> {
  if (!supabaseClient) return;
  const uid = await ensurePublicUserRow();
  if (!uid) return;

  const todayIso = getLocalIsoDate();
  const mins = params.minutesSpent ?? 15;

  const { data: existingLog } = await supabaseClient
    .from('study_activity_logs')
    .select('id, minutes_studied, topics_completed')
    .eq('user_id', uid)
    .eq('study_date', todayIso)
    .maybeSingle();

  if (existingLog) {
    await supabaseClient
      .from('study_activity_logs')
      .update({
        minutes_studied: (existingLog.minutes_studied || 0) + mins,
      })
      .eq('id', existingLog.id);
  } else {
    await supabaseClient.from('study_activity_logs').insert({
      user_id: uid,
      course_id: params.courseId ?? null,
      study_date: todayIso,
      minutes_studied: mins,
      topics_completed: 0,
    });
  }

  if (params.scorePercent >= 80) {
    await supabaseClient.from('notifications').insert({
      user_id: uid,
      kind: 'streak-milestone',
      title: `Hoàn thành xuất sắc: ${params.examTitle} (${params.scorePercent}%)`,
      body: 'Kết quả luyện đề đã được ghi nhận vào chuỗi học tập hôm nay của bạn!',
      target_path: '/practice',
      is_read: false,
    });
  }

  await recalculateAndSyncUserStreak(uid);
  emitSupabaseDataUpdated();
}

export interface LiveTopicLookupResult {
  course: DbCourseRow;
  topic: DbRoadmapTopicRow;
  chapterTopics: DbRoadmapTopicRow[];
  allCourseTopics: DbRoadmapTopicRow[];
}

export async function fetchTopicWithCourseFromSupabase(
  courseId: string,
  topicIdOrKey: string
): Promise<LiveTopicLookupResult | null> {
  if (!supabaseClient) return null;

  const isUuid =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

  let courseRow: DbCourseRow | null = null;
  if (isUuid.test(courseId)) {
    const { data } = await supabaseClient
      .from('courses')
      .select(
        'id, user_id, base_course_id, title, symbol, accent_color, exam_datetime, daily_study_minutes, goal_score, status'
      )
      .eq('id', courseId)
      .maybeSingle();
    courseRow = (data as DbCourseRow | null) ?? null;
  }

  if (!courseRow) {
    const bundle = await fetchLiveUserBundle();
    if (!bundle || bundle.courses.length === 0) return null;
    courseRow =
      bundle.courses.find((c) => c.id === courseId) ??
      bundle.courses.find((c) =>
        courseId.includes('algebra')
          ? c.title.toLowerCase().includes('đại số')
          : c.title.toLowerCase().includes('giải tích')
      ) ??
      bundle.courses[0];
  }

  const { data: topicsData } = await supabaseClient
    .from('roadmap_topics')
    .select(
      'id, course_id, syllabus_topic_key, chapter_id, chapter_code, chapter_title, chapter_order, topic_code, title, order_index, estimated_minutes, scheduled_date, status, overdue, reschedule_count, cached_summary, completed_at'
    )
    .eq('course_id', courseRow.id)
    .order('chapter_order', { ascending: true })
    .order('order_index', { ascending: true });

  const allCourseTopics = (topicsData ?? []) as DbRoadmapTopicRow[];
  if (allCourseTopics.length === 0) return null;

  const matchedTopic =
    allCourseTopics.find((t) => t.id === topicIdOrKey) ??
    allCourseTopics.find((t) => t.syllabus_topic_key === topicIdOrKey) ??
    null;

  if (!matchedTopic) return null;

  const chapterTopics = allCourseTopics.filter(
    (t) => t.chapter_id === matchedTopic.chapter_id
  );

  return {
    course: courseRow,
    topic: matchedTopic,
    chapterTopics,
    allCourseTopics,
  };
}

export async function saveTopicCachedSummary(
  topicUuid: string,
  payload: Record<string, unknown>
): Promise<void> {
  if (!supabaseClient) return;
  await supabaseClient
    .from('roadmap_topics')
    .update({
      cached_summary: payload,
      updated_at: new Date().toISOString(),
    })
    .eq('id', topicUuid);
}

export async function markNotificationReadInSupabase(
  notificationId: string
): Promise<void> {
  if (!supabaseClient) return;
  await supabaseClient
    .from('notifications')
    .update({ is_read: true })
    .eq('id', notificationId);
  emitSupabaseDataUpdated();
}

export async function markAllNotificationsReadInSupabase(): Promise<void> {
  if (!supabaseClient) return;
  const uid = await getAuthenticatedUserId();
  if (!uid) return;
  await supabaseClient
    .from('notifications')
    .update({ is_read: true })
    .eq('user_id', uid)
    .eq('is_read', false);
  emitSupabaseDataUpdated();
}
