/**
 * Unified REST API Client for MiuLearn Backend (`/api/*`).
 * Handles JWT access tokens, HttpOnly refresh cookie rotation, single-flight 401 refresh,
 * and typed wrappers for Auth, Onboarding, Users, Dashboard, Schedule, Library, Courses,
 * Diagnostic, Roadmap, Overdue, Micro-Quizzes, and Checkpoints.
 */

const RAW_BASE = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.trim() || '/api';
export const API_BASE_URL = RAW_BASE.replace(/\/+$/, '');

const ACCESS_TOKEN_STORAGE_KEY = 'miulearn.access_token.v1';

export class ApiError extends Error {
  status: number;
  code: string;
  details?: unknown;
  data?: Record<string, unknown>;

  constructor(
    status: number,
    message: string,
    code = 'API_ERROR',
    data?: Record<string, unknown>,
  ) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = data?.details;
    this.data = data;
  }
}

let inMemoryAccessToken: string | null = null;
let refreshPromise: Promise<string | null> | null = null;

export function getAccessToken(): string | null {
  if (inMemoryAccessToken) return inMemoryAccessToken;
  try {
    const stored = localStorage.getItem(ACCESS_TOKEN_STORAGE_KEY);
    if (stored) {
      inMemoryAccessToken = stored;
      return stored;
    }
  } catch {
    // ignore storage errors
  }
  return null;
}

export function setAccessToken(token: string | null): void {
  inMemoryAccessToken = token;
  try {
    if (token) {
      localStorage.setItem(ACCESS_TOKEN_STORAGE_KEY, token);
    } else {
      localStorage.removeItem(ACCESS_TOKEN_STORAGE_KEY);
    }
  } catch {
    // ignore storage errors
  }
}

export function resolveBackendAssetUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:')) {
    return url;
  }
  if (url.startsWith('/')) return url;
  return `/${url}`;
}

async function refreshAccessToken(): Promise<string | null> {
  if (refreshPromise) return refreshPromise;
  refreshPromise = (async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/auth/refresh`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
      });
      if (!res.ok) {
        setAccessToken(null);
        return null;
      }
      const data = (await res.json()) as { accessToken?: string };
      if (data.accessToken) {
        setAccessToken(data.accessToken);
        return data.accessToken;
      }
      setAccessToken(null);
      return null;
    } catch {
      return null;
    } finally {
      refreshPromise = null;
    }
  })();
  return refreshPromise;
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  formData?: FormData;
  auth?: boolean;
  retryOn401?: boolean;
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const {
    method = 'GET',
    body,
    formData,
    auth = true,
    retryOn401 = true,
  } = options;

  const url = `${API_BASE_URL}${path.startsWith('/') ? path : `/${path}`}`;
  const headers: Record<string, string> = {};

  if (!formData && body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  if (auth) {
    const token = getAccessToken();
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
  }

  let res: Response;
  try {
    res = await fetch(url, {
      method,
      credentials: 'include',
      headers,
      body: formData ? formData : body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(
      0,
      'Không thể kết nối tới máy chủ Backend. Hãy kiểm tra Backend đang chạy tại cổng 5001.',
      'NETWORK_ERROR',
    );
  }

  if (res.status === 401 && auth && retryOn401 && !path.startsWith('/auth/')) {
    const newToken = await refreshAccessToken();
    if (newToken) {
      return request<T>(path, { ...options, retryOn401: false });
    }
  }

  const text = await res.text();
  let parsed: Record<string, unknown> = {};
  if (text) {
    try {
      parsed = JSON.parse(text) as Record<string, unknown>;
    } catch {
      parsed = { message: text };
    }
  }

  if (!res.ok) {
    const msg =
      (typeof parsed.message === 'string' && parsed.message) ||
      (typeof parsed.detail === 'string' && parsed.detail) ||
      `Yêu cầu thất bại (HTTP ${res.status})`;
    const code = (typeof parsed.error === 'string' && parsed.error) || `HTTP_${res.status}`;
    throw new ApiError(res.status, msg, code, parsed);
  }

  return parsed as T;
}

// =============================================================================
// Shared Backend DTO Types
// =============================================================================

export interface BackendUser {
  id: string;
  username: string;
  email: string;
  firstName?: string;
  lastName?: string;
  displayName: string;
  avatarUrl?: string | null;
  school?: string;
  major?: string;
  onboardingCompleted: boolean;
  notificationSettings?: {
    dailyStudyReminder: boolean;
    overdueEndOfDayAlert: boolean;
    timezone: string;
  };
}

export interface AuthResponse {
  accessToken: string;
  user: BackendUser;
}

export interface WeeklyTemplate {
  mon: number;
  tue: number;
  wed: number;
  thu: number;
  fri: number;
  sat: number;
  sun: number;
}

export interface OnboardingProfile {
  learnerType: string;
  goalLevel: 'pass' | 'good' | 'excellent';
  studyStyle: 'daily_even' | 'weekend_heavy' | 'short_sessions';
  preferredTimeSlot: 'morning' | 'afternoon' | 'evening' | 'late_night';
  priorKnowledgeNote?: string;
}

export interface OnboardingResponse {
  onboardingCompleted: boolean;
  profile: OnboardingProfile | null;
  weeklyTemplate: WeeklyTemplate;
}

export interface LibraryCourseItem {
  id: string;
  code: string;
  title: string;
  symbol: string;
  accentColor: string;
  description: string;
  subject: string;
  chapterCount: number;
  topicCount: number;
  estimatedTotalMinutes: number;
  hasSampleSyllabus: boolean;
  pdfUrl?: string | null;
}

export interface SyllabusSourceRef {
  sourceType?: string;
  sourceLabel?: string;
  fileName?: string;
  pageNumber?: number | null;
  scope?: 'shared' | 'private';
  excerpt?: string;
}

export interface SyllabusTopicNode {
  id: string;
  code: string;
  title: string;
  estimatedMinutes: number;
  prerequisites?: string[];
  sourcePages?: number[];
  isExamFocus?: boolean;
  sourceRefs?: SyllabusSourceRef[];
}

export interface SyllabusChapterNode {
  id: string;
  code: string;
  title: string;
  order: number;
  totalEstimatedMinutes?: number;
  topics: SyllabusTopicNode[];
}

export interface SyllabusTreeDTO {
  chapters: SyllabusChapterNode[];
}

export interface UserCourseSummary {
  id: string;
  title: string;
  symbol: string;
  accentColor: string;
  mode?: string;
  examDateTime: string;
  daysUntilExam: number;
  dailyStudyMinutes?: number;
  progressPercent: number;
  completedTopics?: number;
  totalTopics?: number;
  status: string;
}

export interface RoadmapTopicDTO {
  id: string;
  syllabusTopicKey?: string;
  chapterId: string;
  code: string;
  title: string;
  estimatedMinutes: number;
  scheduledDate: string | null;
  status: 'pending' | 'in_progress' | 'needs_review' | 'completed' | 'skipped';
  overdue: boolean;
  isExamFocus: boolean;
  isHidden?: boolean;
  rescheduleCount?: number;
  prerequisites?: string[];
  sourceRefs?: SyllabusSourceRef[];
  diagnosticGapNote?: string | null;
  bestMicroQuizScore?: number | null;
}

export interface RoadmapCheckpointDTO {
  id: string;
  type?: 'chapter' | 'final';
  chapterId?: string | null;
  title: string;
  questionCount?: number;
  durationMinutes: number;
  status?: string;
  bestScorePercent?: number | null;
  readinessScore?: number | null;
  unlocked?: boolean;
}

export interface RoadmapChapterDTO {
  id: string;
  code: string;
  title: string;
  status: 'completed' | 'in_progress' | 'upcoming';
  completedCount: number;
  totalCount: number;
  totalEstimatedMinutes: number;
  topics: RoadmapTopicDTO[];
  chapterCheckpoint?: RoadmapCheckpointDTO | null;
}

export interface WeekStripDayDTO {
  date: string;
  dayLabel: string;
  status: 'completed' | 'overdue' | 'rest' | 'scheduled';
  scheduledMinutes: number;
}

export interface RoadmapResponse {
  view: string;
  course: {
    id: string;
    title: string;
    symbol: string;
    accentColor: string;
    examDateTime: string;
    daysUntilExam: number;
    dailyStudyMinutes: number;
    mode?: string;
    status?: string;
  };
  progress: {
    completed: number;
    skipped: number;
    remaining: number;
    total: number;
    percent: number;
    remainingEstimatedMinutes?: number;
  };
  chapters: RoadmapChapterDTO[];
  weekStrip: WeekStripDayDTO[];
  todayTasks: Array<{
    topicId: string;
    code: string;
    title: string;
    estimatedMinutes: number;
    status: string;
  }>;
  finalCheckpoint?: RoadmapCheckpointDTO | null;
  overdueTopics: Array<{
    topicId: string;
    code: string;
    title: string;
    chapterTitle: string;
    scheduledDate: string | null;
    estimatedMinutes: number;
    status: string;
    rescheduleCount: number;
  }>;
}

export interface DashboardResponse {
  date: string;
  availableMinutesToday: number;
  isRestDay: boolean;
  weekStrip: WeekStripDayDTO[];
  todayTasks: Array<{
    topicId: string;
    courseId: string;
    courseTitle: string;
    topicCode?: string;
    title: string;
    estimatedMinutes: number;
    status: string;
    isExamFocus?: boolean;
  }>;
  courses: Array<{
    id: string;
    title: string;
    symbol: string;
    accentColor: string;
    examDateTime: string;
    daysUntilExam: number;
    dailyStudyMinutes?: number;
    progress: {
      completed: number;
      skipped: number;
      remaining: number;
      total: number;
      remainingEstimatedMinutes?: number;
    };
  }>;
  overdueBanner: {
    hasOverdue: boolean;
    totalOverdueCount: number;
    byCourse: Array<{
      courseId: string;
      courseTitle: string;
      overdueCount: number;
    }>;
  };
}

export interface TopicDetailResponse {
  breadcrumb: {
    courseTitle: string;
    chapterTitle: string;
    topicTitle: string;
  };
  topic: RoadmapTopicDTO;
  summaryMarkdownLaTeX: string;
  keyFormulasLaTeX: string[];
  workedExamples: Array<{
    problemLaTeX: string;
    stepsLaTeX: string[];
    finalAnswerLaTeX: string;
  }>;
  commonMistakesLaTeX: string[];
  citations: Array<{
    sourceType?: string;
    sourceLabel: string;
    fileName: string;
    pageNumber?: number | null;
    scope?: string;
    excerpt?: string;
  }>;
  aiGenerated: boolean;
  chapterSidebar: Array<{
    topicId: string;
    code: string;
    title: string;
    status: string;
    isCurrent: boolean;
  }>;
  microQuizSummary: {
    attemptsCount: number;
    bestScorePercent: number | null;
    passed: boolean;
  };
  nextTopicId: string | null;
}

export interface QuizQuestionDTO {
  id: string;
  topicId?: string;
  chapterId?: string;
  type: 'mcq' | 'true_false' | 'fill_blank';
  promptLaTeX: string;
  optionsLaTeX?: string[] | null;
  hintLaTeX?: string | null;
}

export interface StartMicroQuizResponse {
  attemptId: string;
  topicId: string;
  breadcrumb?: { courseTitle: string; chapterTitle: string; topicTitle: string };
  passThreshold: number;
  questions: QuizQuestionDTO[];
  savedAnswers: Array<{ questionId: string; answer: string | number | boolean | null }>;
  aiGenerated: boolean;
}

export interface SubmitMicroQuizResponse {
  attemptId: string;
  scorePercent: number;
  passed: boolean;
  topicStatus: string;
  results: Array<{
    questionId: string;
    isCorrect: boolean;
    correctAnswerLaTeX: string;
    explanationLaTeX: string;
  }>;
  autoRescheduledReview?: { scheduledDate: string } | null;
  nextAction?: { type: string; targetId?: string | null };
}

export interface StartCheckpointResponse {
  attemptId: string;
  checkpointId: string;
  type: 'chapter' | 'final';
  durationMinutes: number;
  startedAt: string;
  expiresAt: string;
  questions: QuizQuestionDTO[];
  savedAnswers: Array<{ questionId: string; answer: string | number | boolean | null }>;
  aiGenerated: boolean;
}

export interface SubmitCheckpointResponse {
  attemptId: string;
  type: 'chapter' | 'final';
  scorePercent: number;
  readinessScore?: number | null;
  results: Array<{
    questionId: string;
    topicId?: string | null;
    isCorrect: boolean;
    correctAnswerLaTeX: string;
    explanationLaTeX: string;
    citation?: {
      sourceLabel?: string;
      fileName: string;
      pageNumber?: number | null;
    };
  }>;
  weakTopics: Array<{
    topicId: string;
    title: string;
    learnUrl: string;
    wasSkipped: boolean;
  }>;
  gapReportByChapter?: Array<{
    chapterId: string;
    chapterTitle?: string;
    accuracyPercent: number;
    weakTopicCount: number;
  }> | null;
  canGenerateRevisionRoadmap: boolean;
}

export interface OverdueItemDTO {
  courseId: string;
  courseTitle: string;
  topicId: string;
  topicCode: string;
  topicTitle: string;
  chapterTitle: string;
  scheduledDate: string;
  daysOverdue: number;
  estimatedMinutes: number;
  status: string;
  isPrerequisite: boolean;
  dependentTopics: Array<{ id: string; title: string }>;
  rescheduleCount: number;
  showProcrastinationNudge: boolean;
}

export interface UserStatsResponse {
  totalCompletedTopics: number;
  totalSkippedTopics: number;
  totalRemainingTopics: number;
  avgMicroQuizScore: number | null;
  avgCheckpointScore: number | null;
  byCourse: Array<{
    courseId: string;
    title: string;
    completionRate: number;
    readinessScore?: number | null;
  }>;
}

export interface UserAttemptItem {
  attemptId: string;
  type: string;
  courseId: string;
  title: string;
  scorePercent: number | null;
  readinessScore?: number | null;
  passed?: boolean | null;
  submittedAt: string | null;
}

export interface DiagnosticStartResponse {
  skipped: boolean;
  diagnosticId?: string;
  questions?: QuizQuestionDTO[];
  aiGenerated?: boolean;
}

export interface DiagnosticSubmitResponse {
  overallScore: number;
  topicEvaluations: Array<{
    topicId: string;
    classification: 'strong' | 'has_gap' | 'unknown';
    scorePercent: number;
    gapSummaryLaTeX?: string | null;
    referSources?: Array<{ fileName: string; pageNumber?: number | null }>;
  }>;
}

// =============================================================================
// API Namespaces
// =============================================================================

export const healthApi = {
  checkBackend: () =>
    request<{ status: string; service: string; dbDriver: string; aiMockFallback: boolean }>(
      '/health',
      { auth: false },
    ),
  checkAi: () =>
    request<{ connected: boolean; aiServiceUrl: string; aiHealth?: Record<string, unknown> }>(
      '/health/ai',
      { auth: false },
    ),
};

export const authApi = {
  register: (payload: {
    firstName: string;
    lastName: string;
    username: string;
    email: string;
    password: string;
  }) => request<AuthResponse>('/auth/register', { method: 'POST', body: payload, auth: false }),

  login: (payload: { identifier: string; password: string }) =>
    request<AuthResponse>('/auth/login', { method: 'POST', body: payload, auth: false }),

  logout: () => request<{ message: string }>('/auth/logout', { method: 'POST', retryOn401: false }),

  refresh: refreshAccessToken,

  forgotPassword: (email: string) =>
    request<{ message: string }>('/auth/forgot-password', {
      method: 'POST',
      body: { email },
      auth: false,
    }),

  resetPassword: (payload: { token: string; newPassword: string }) =>
    request<{ message: string }>('/auth/reset-password', {
      method: 'POST',
      body: payload,
      auth: false,
    }),

  googleLogin: (idToken: string) =>
    request<AuthResponse>('/auth/google', {
      method: 'POST',
      body: { idToken },
      auth: false,
    }),
};

export const userApi = {
  getMe: () => request<BackendUser>('/users/me'),

  updateMe: (payload: {
    firstName?: string;
    lastName?: string;
    displayName?: string;
    school?: string;
    major?: string;
  }) => request<{ user: BackendUser }>('/users/me', { method: 'PATCH', body: payload }),

  uploadAvatar: (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return request<{ avatarUrl: string }>('/users/me/avatar', { method: 'POST', formData });
  },

  getStats: (courseId?: string) =>
    request<UserStatsResponse>(
      courseId ? `/users/me/stats?courseId=${encodeURIComponent(courseId)}` : '/users/me/stats',
    ),

  getAttempts: (params?: { courseId?: string; type?: string; page?: number; limit?: number }) => {
    const sp = new URLSearchParams();
    if (params?.courseId) sp.set('courseId', params.courseId);
    if (params?.type) sp.set('type', params.type);
    if (params?.page) sp.set('page', String(params.page));
    if (params?.limit) sp.set('limit', String(params.limit));
    const qs = sp.toString();
    return request<{ items: UserAttemptItem[]; pagination: { page: number; limit: number; total: number } }>(
      `/users/me/attempts${qs ? `?${qs}` : ''}`,
    );
  },

  updateNotifications: (payload: {
    dailyStudyReminder?: boolean;
    overdueEndOfDayAlert?: boolean;
    timezone?: string;
  }) =>
    request<{ notificationSettings: BackendUser['notificationSettings'] }>(
      '/users/me/notifications',
      { method: 'PATCH', body: payload },
    ),
};

export const onboardingApi = {
  get: () => request<OnboardingResponse>('/onboarding'),

  submit: (payload: {
    learnerType: string;
    goalLevel: 'pass' | 'good' | 'excellent';
    studyStyle: 'daily_even' | 'weekend_heavy' | 'short_sessions';
    preferredTimeSlot: 'morning' | 'afternoon' | 'evening' | 'late_night';
    priorKnowledgeNote?: string;
    defaultDailyMinutes?: number;
    weeklyTemplate: WeeklyTemplate;
  }) =>
    request<{ profile: OnboardingProfile; weeklyTemplate: WeeklyTemplate; onboardingCompleted: boolean }>(
      '/onboarding',
      { method: 'POST', body: payload },
    ),

  update: (payload: Partial<OnboardingProfile>) =>
    request<{ profile: OnboardingProfile }>('/onboarding', { method: 'PATCH', body: payload }),
};

export const dashboardApi = {
  get: (date?: string) =>
    request<DashboardResponse>(date ? `/dashboard?date=${encodeURIComponent(date)}` : '/dashboard'),
};

export const scheduleApi = {
  get: (from?: string, to?: string) => {
    const sp = new URLSearchParams();
    if (from) sp.set('from', from);
    if (to) sp.set('to', to);
    const qs = sp.toString();
    return request<{
      defaultDailyMinutes: number;
      weeklyTemplate: WeeklyTemplate;
      dailyOverrides: Array<{ date: string; availableMinutes: number; note: string }>;
    }>(`/schedule${qs ? `?${qs}` : ''}`);
  },

  updateWeekly: (payload: Partial<WeeklyTemplate> & { defaultDailyMinutes?: number }) =>
    request<{ weeklyTemplate: WeeklyTemplate; recalculatedCourses: unknown[] }>('/schedule/weekly', {
      method: 'PUT',
      body: payload,
    }),

  setOverride: (date: string, payload: { availableMinutes: number; note?: string }) =>
    request<{ override: { date: string; availableMinutes: number; note: string }; recalculatedCourses: unknown[] }>(
      `/schedule/overrides/${encodeURIComponent(date)}`,
      { method: 'PUT', body: payload },
    ),

  deleteOverride: (date: string) =>
    request<{ deletedDate: string; recalculatedCourses: unknown[] }>(
      `/schedule/overrides/${encodeURIComponent(date)}`,
      { method: 'DELETE' },
    ),
};

export const libraryApi = {
  listCourses: (search?: string) =>
    request<{ courses: LibraryCourseItem[] }>(
      search ? `/library/courses?search=${encodeURIComponent(search)}` : '/library/courses',
    ),

  getCourse: (baseCourseId: string) =>
    request<{ course: LibraryCourseItem; baseSyllabusTree: SyllabusTreeDTO }>(
      `/library/courses/${encodeURIComponent(baseCourseId)}`,
    ),
};

export const courseApi = {
  list: (status?: string) =>
    request<{ courses: UserCourseSummary[] }>(
      status ? `/courses?status=${encodeURIComponent(status)}` : '/courses',
    ),

  getExamSchedule: () =>
    request<{
      exams: Array<{
        courseId: string;
        title: string;
        symbol: string;
        accentColor: string;
        examDateTime: string;
        daysUntilExam: number;
      }>;
    }>('/courses/exam-schedule'),

  createDemo: (baseCourseId?: string) =>
    request<{
      course: UserCourseSummary;
      roadmap: RoadmapResponse;
      demoSessionToken?: string;
    }>('/courses/demo', {
      method: 'POST',
      body: baseCourseId ? { baseCourseId } : {},
    }),

  create: (payload: {
    mode: 'shared_only' | 'shared_plus_private' | 'private_only';
    baseCourseId?: string;
    title: string;
    examDateTime: string;
    dailyStudyMinutes?: number;
  }) =>
    request<{ course: UserCourseSummary; syllabusReady: boolean; syllabusTree?: SyllabusTreeDTO }>(
      '/courses',
      { method: 'POST', body: payload },
    ),

  getById: (courseId: string) =>
    request<{
      course: UserCourseSummary & { baseCourseId?: string | null; hiddenTopicIds?: string[] };
      documents: Array<{
        id: string;
        fileName: string;
        fileType: string;
        fileRole: string;
        status: string;
      }>;
      syllabusTree: SyllabusTreeDTO;
      latestJob?: { id: string; type: string; status: string; progress: number; errorMessage?: string } | null;
    }>(`/courses/${encodeURIComponent(courseId)}`),

  update: (
    courseId: string,
    payload: {
      title?: string;
      examDateTime?: string;
      dailyStudyMinutes?: number;
      hiddenTopicIds?: string[];
    },
  ) =>
    request<{ course: UserCourseSummary; capacityWarning?: Record<string, unknown> | null }>(
      `/courses/${encodeURIComponent(courseId)}`,
      { method: 'PATCH', body: payload },
    ),

  remove: (courseId: string) =>
    request<{ deleted: boolean }>(`/courses/${encodeURIComponent(courseId)}`, { method: 'DELETE' }),

  uploadDocuments: (courseId: string, files: File[], fileRoles?: string[]) => {
    const formData = new FormData();
    files.forEach((f) => formData.append('files', f));
    if (fileRoles && fileRoles.length > 0) {
      formData.append('fileRoles', JSON.stringify(fileRoles));
    }
    return request<{
      documents: Array<{
        id: string;
        fileName: string;
        fileType: string;
        fileRole: string;
        status: string;
        jobId: string;
      }>;
    }>(`/courses/${encodeURIComponent(courseId)}/documents`, {
      method: 'POST',
      formData,
    });
  },

  deleteDocument: (courseId: string, docId: string) =>
    request<{ deleted: boolean }>(
      `/courses/${encodeURIComponent(courseId)}/documents/${encodeURIComponent(docId)}`,
      { method: 'DELETE' },
    ),

  buildSyllabus: (courseId: string, documentIds?: string[]) =>
    request<{ jobId: string; status: string }>(
      `/courses/${encodeURIComponent(courseId)}/syllabus/build`,
      { method: 'POST', body: documentIds ? { documentIds } : {} },
    ),

  getJobStatus: (courseId: string, jobId: string) =>
    request<{
      jobId: string;
      type: string;
      status: 'queued' | 'processing' | 'completed' | 'failed';
      progress: number;
      result?: Record<string, unknown> | null;
      errorMessage?: string | null;
    }>(`/courses/${encodeURIComponent(courseId)}/jobs/${encodeURIComponent(jobId)}`),
};

export const diagnosticApi = {
  suggestKnown: (courseId: string, priorKnowledgeNote: string) =>
    request<{
      suggestedTopicIds: string[];
      matches: Array<{ topicId: string; confidence: number; matchedPhrase: string }>;
    }>(`/diagnostic/${encodeURIComponent(courseId)}/suggest-known`, {
      method: 'POST',
      body: { priorKnowledgeNote },
    }),

  start: (courseId: string, payload: { knownTopicIds: string[]; knownChapterIds?: string[] }) =>
    request<DiagnosticStartResponse>(`/diagnostic/${encodeURIComponent(courseId)}/start`, {
      method: 'POST',
      body: payload,
    }),

  get: (courseId: string) =>
    request<{
      diagnosticId: string;
      status: 'in_progress' | 'completed';
      questions: QuizQuestionDTO[];
      evaluations?: DiagnosticSubmitResponse['topicEvaluations'];
    }>(`/diagnostic/${encodeURIComponent(courseId)}`),

  submit: (
    courseId: string,
    payload: {
      diagnosticId: string;
      answers: Array<{ questionId: string; answer: string | number | boolean | null }>;
    },
  ) =>
    request<DiagnosticSubmitResponse>(`/diagnostic/${encodeURIComponent(courseId)}/submit`, {
      method: 'POST',
      body: payload,
    }),
};

export const roadmapApi = {
  generate: (
    courseId: string,
    payload: {
      assessmentMode?: 'self_assess' | 'diagnostic';
      knownChapterIds?: string[];
      knownTopicIds?: string[];
      dailyStudyMinutes?: number;
      strategy?: 'normal' | 'cram_exam_focus';
      skipTopicIds?: string[];
    } = {},
  ) =>
    request<{ roadmap: RoadmapResponse; capacityCheck: Record<string, unknown> }>(
      `/roadmap/${encodeURIComponent(courseId)}/generate`,
      { method: 'POST', body: payload },
    ),

  get: (courseId: string, view = 'chapter', weekStart?: string) => {
    const sp = new URLSearchParams({ view });
    if (weekStart) sp.set('weekStart', weekStart);
    return request<RoadmapResponse>(`/roadmap/${encodeURIComponent(courseId)}?${sp.toString()}`);
  },

  getTopicDetail: (courseId: string, topicId: string) =>
    request<TopicDetailResponse>(
      `/roadmap/${encodeURIComponent(courseId)}/topics/${encodeURIComponent(topicId)}`,
    ),

  restoreTopic: (courseId: string, topicId: string) =>
    request<{ topic: { id: string; status: string; scheduledDate: string | null }; capacityWarning?: unknown }>(
      `/roadmap/${encodeURIComponent(courseId)}/topics/${encodeURIComponent(topicId)}/restore`,
      { method: 'PATCH' },
    ),

  askTopicQA: (
    courseId: string,
    topicId: string,
    payload: { question: string; chatHistory?: Array<{ role: 'user' | 'assistant'; content: string }> },
  ) =>
    request<{
      answerMarkdownLaTeX: string;
      citations: Array<{ sourceLabel?: string; fileName: string; pageNumber?: number | null; scope?: string }>;
      isOffTopic: boolean;
      aiGenerated: boolean;
    }>(`/roadmap/${encodeURIComponent(courseId)}/topics/${encodeURIComponent(topicId)}/ask`, {
      method: 'POST',
      body: payload,
    }),
};

export const overdueApi = {
  list: (courseId?: string) =>
    request<{ totalCount: number; items: OverdueItemDTO[] }>(
      courseId ? `/overdue?courseId=${encodeURIComponent(courseId)}` : '/overdue',
    ),

  rescheduleDay: (
    courseId: string,
    payload: {
      topicIds: string[];
      quickAction?: 'shift_tomorrow';
      targetDate?: string;
      mode?: 'merge' | 'cascade';
      forceOverload?: boolean;
    },
  ) =>
    request<{
      updatedTopics: unknown[];
      dayLoadInfo: Record<string, unknown>;
      examDeadlineCheck: Record<string, unknown>;
      nudges?: unknown[];
    }>(`/overdue/${encodeURIComponent(courseId)}/reschedule-day`, {
      method: 'POST',
      body: payload,
    }),

  rescheduleWeek: (
    courseId: string,
    payload: { topicIds: string[]; targetWeekStart: string },
  ) =>
    request<{ updatedTopics: unknown[]; capacityWarning?: unknown; nudges?: unknown[] }>(
      `/overdue/${encodeURIComponent(courseId)}/reschedule-week`,
      { method: 'POST', body: payload },
    ),

  skip: (
    courseId: string,
    payload: { topicIds: string[]; confirmPrerequisiteRisk?: boolean },
  ) =>
    request<{ skippedTopicIds: string[] }>(`/overdue/${encodeURIComponent(courseId)}/skip`, {
      method: 'POST',
      body: payload,
    }),
};

export const quizApi = {
  start: (topicId: string, payload: { retake?: boolean; questionCount?: number } = {}) =>
    request<StartMicroQuizResponse>(`/quizzes/topics/${encodeURIComponent(topicId)}/start`, {
      method: 'POST',
      body: payload,
    }),

  saveAnswers: (
    attemptId: string,
    answers: Array<{ questionId: string; answer: string | number | boolean | null }>,
  ) =>
    request<{ attemptId: string; answeredCount: number; totalQuestions: number }>(
      `/quizzes/attempts/${encodeURIComponent(attemptId)}/answers`,
      { method: 'PATCH', body: { answers } },
    ),

  submit: (
    attemptId: string,
    answers: Array<{ questionId: string; answer: string | number | boolean | null }>,
  ) =>
    request<SubmitMicroQuizResponse>(`/quizzes/attempts/${encodeURIComponent(attemptId)}/submit`, {
      method: 'POST',
      body: { answers },
    }),

  getAttempt: (attemptId: string) =>
    request<{ attempt: Record<string, unknown>; results: SubmitMicroQuizResponse['results'] }>(
      `/quizzes/attempts/${encodeURIComponent(attemptId)}`,
    ),
};

export const checkpointApi = {
  start: (checkpointId: string, payload: { includeSkipped?: boolean } = {}) =>
    request<StartCheckpointResponse>(`/checkpoints/${encodeURIComponent(checkpointId)}/start`, {
      method: 'POST',
      body: payload,
    }),

  submit: (
    attemptId: string,
    payload: {
      answers: Array<{ questionId: string; answer: string | number | boolean | null }>;
      autoSubmittedByTimer?: boolean;
    },
  ) =>
    request<SubmitCheckpointResponse>(
      `/checkpoints/attempts/${encodeURIComponent(attemptId)}/submit`,
      { method: 'POST', body: payload },
    ),

  getAttempt: (attemptId: string) =>
    request<SubmitCheckpointResponse & { attempt: Record<string, unknown> }>(
      `/checkpoints/attempts/${encodeURIComponent(attemptId)}`,
    ),

  generateRevisionRoadmap: (
    attemptId: string,
    payload: { includeSkippedWeakTopics?: boolean; selectedTopicIds?: string[] } = {},
  ) =>
    request<{ updatedRoadmap: RoadmapResponse; reviewTopicCount: number; capacityWarning?: unknown }>(
      `/checkpoints/attempts/${encodeURIComponent(attemptId)}/revision-roadmap`,
      { method: 'POST', body: payload },
    ),
};
