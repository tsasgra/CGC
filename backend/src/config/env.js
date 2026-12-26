import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const parseBool = (val, defaultVal = false) => {
  if (val === undefined || val === null || val === '') return defaultVal;
  return String(val).toLowerCase() === 'true' || val === '1';
};

const parseIntSafe = (val, defaultVal) => {
  const n = Number.parseInt(val, 10);
  return Number.isFinite(n) ? n : defaultVal;
};

export const env = {
  get nodeEnv() {
    return process.env.NODE_ENV || 'development';
  },
  get isProd() {
    return process.env.NODE_ENV === 'production';
  },
  get isTest() {
    return process.env.NODE_ENV === 'test';
  },
  port: parseIntSafe(process.env.PORT, 5001),
  backendPublicUrl: (process.env.BACKEND_PUBLIC_URL || `http://localhost:${parseIntSafe(process.env.PORT, 5001)}`).replace(/\/$/, ''),
  frontendUrl: (process.env.FRONTEND_URL || 'http://localhost:5173').replace(/\/$/, ''),
  corsOrigins: (process.env.CORS_ORIGINS || 'http://localhost:5173,http://localhost:3000')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean),

  get dbDriver() {
    return process.env.DB_DRIVER || 'auto';
  },
  supabaseUrl: process.env.SUPABASE_URL || '',
  supabaseServiceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY || '',

  jwtAccessSecret: process.env.JWT_ACCESS_SECRET || 'miulearn-dev-access-secret-key-please-change-in-prod',
  jwtRefreshSecret: process.env.JWT_REFRESH_SECRET || 'miulearn-dev-refresh-secret-key-please-change-in-prod',
  jwtAccessExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '15m',
  jwtRefreshExpiresDays: parseIntSafe(process.env.JWT_REFRESH_EXPIRES_DAYS, 14),

  cookieSecure: parseBool(process.env.COOKIE_SECURE, process.env.NODE_ENV === 'production'),
  cookieSameSite: process.env.COOKIE_SAME_SITE || (process.env.NODE_ENV === 'production' ? 'none' : 'lax'),

  aiServiceUrl: (process.env.AI_SERVICE_URL || 'http://localhost:8000').replace(/\/$/, ''),
  internalApiKey: process.env.INTERNAL_API_KEY || 'miulearn-dev-internal-api-key',
  get aiMockFallback() {
    return parseBool(process.env.AI_MOCK_FALLBACK, process.env.NODE_ENV !== 'production');
  },

  cronSecret: process.env.CRON_SECRET || 'miulearn-dev-cron-secret',
  googleClientId: process.env.GOOGLE_CLIENT_ID || '',

  resendApiKey: process.env.RESEND_API_KEY || '',
  smtpHost: process.env.SMTP_HOST || '',
  smtpPort: parseIntSafe(process.env.SMTP_PORT, 587),
  smtpUser: process.env.SMTP_USER || '',
  smtpPass: process.env.SMTP_PASS || '',
  mailFrom: process.env.MAIL_FROM || 'MiuLearn <noreply@miulearn.app>',

  maxAvatarSizeBytes: parseIntSafe(process.env.MAX_AVATAR_SIZE_MB, 5) * 1024 * 1024,
  maxDocSizeBytes: parseIntSafe(process.env.MAX_DOC_SIZE_MB, 20) * 1024 * 1024,
  maxDocPages: parseIntSafe(process.env.MAX_DOC_PAGES, 200),
  maxDocsPerCourse: parseIntSafe(process.env.MAX_DOCS_PER_COURSE, 10),
  procrastinationNudgeThreshold: parseIntSafe(process.env.PROCRASTINATION_NUDGE_THRESHOLD, 3),
  microQuizPassThreshold: parseIntSafe(process.env.MICRO_QUIZ_PASS_THRESHOLD, 80)
};
