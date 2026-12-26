-- =============================================================================
-- Migration 001: Users, Auth Tokens, Onboarding & Schedule Tables
-- MiuLearn (StudyRoadmap) — PostgreSQL / Supabase
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Updated_at trigger helper
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- -----------------------------------------------------------------------------
-- 1. users
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  display_name VARCHAR(200) NOT NULL,
  username VARCHAR(64) NOT NULL UNIQUE,
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash TEXT,
  google_sub VARCHAR(255) UNIQUE,
  avatar_url TEXT,
  school VARCHAR(200),
  major VARCHAR(200),
  is_guest BOOLEAN NOT NULL DEFAULT FALSE,
  onboarding_completed BOOLEAN NOT NULL DEFAULT FALSE,
  notification_settings JSONB NOT NULL DEFAULT '{
    "dailyStudyReminder": false,
    "overdueEndOfDayAlert": false,
    "timezone": "Asia/Ho_Chi_Minh"
  }'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_users_email_lower ON public.users (LOWER(email));
CREATE INDEX IF NOT EXISTS idx_users_username_lower ON public.users (LOWER(username));

DROP TRIGGER IF EXISTS trg_users_updated_at ON public.users;
CREATE TRIGGER trg_users_updated_at
  BEFORE UPDATE ON public.users
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 2. refresh_tokens
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.refresh_tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,
  user_agent TEXT,
  ip_address VARCHAR(64),
  expires_at TIMESTAMPTZ NOT NULL,
  revoked_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_refresh_tokens_user_id ON public.refresh_tokens (user_id);
CREATE INDEX IF NOT EXISTS idx_refresh_tokens_expires_at ON public.refresh_tokens (expires_at);

-- -----------------------------------------------------------------------------
-- 3. password_reset_tokens
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.password_reset_tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,
  expires_at TIMESTAMPTZ NOT NULL,
  used_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_password_reset_tokens_user_id ON public.password_reset_tokens (user_id);

-- -----------------------------------------------------------------------------
-- 4. onboarding_profiles
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.onboarding_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES public.users(id) ON DELETE CASCADE,
  learner_type VARCHAR(100) NOT NULL DEFAULT 'student_year_1',
  goal_level VARCHAR(20) NOT NULL DEFAULT 'good'
    CHECK (goal_level IN ('pass', 'good', 'excellent')),
  study_style VARCHAR(30) NOT NULL DEFAULT 'daily_even'
    CHECK (study_style IN ('daily_even', 'weekend_heavy', 'short_sessions')),
  preferred_time_slot VARCHAR(20) NOT NULL DEFAULT 'evening'
    CHECK (preferred_time_slot IN ('morning', 'afternoon', 'evening', 'late_night')),
  prior_knowledge_note TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

DROP TRIGGER IF EXISTS trg_onboarding_profiles_updated_at ON public.onboarding_profiles;
CREATE TRIGGER trg_onboarding_profiles_updated_at
  BEFORE UPDATE ON public.onboarding_profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 5. schedule_templates (unit: minutes per day, 0 = rest day)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.schedule_templates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES public.users(id) ON DELETE CASCADE,
  default_daily_minutes INTEGER NOT NULL DEFAULT 45
    CHECK (default_daily_minutes >= 0 AND default_daily_minutes <= 1440),
  mon INTEGER NOT NULL DEFAULT 45 CHECK (mon >= 0 AND mon <= 1440),
  tue INTEGER NOT NULL DEFAULT 45 CHECK (tue >= 0 AND tue <= 1440),
  wed INTEGER NOT NULL DEFAULT 45 CHECK (wed >= 0 AND wed <= 1440),
  thu INTEGER NOT NULL DEFAULT 45 CHECK (thu >= 0 AND thu <= 1440),
  fri INTEGER NOT NULL DEFAULT 45 CHECK (fri >= 0 AND fri <= 1440),
  sat INTEGER NOT NULL DEFAULT 60 CHECK (sat >= 0 AND sat <= 1440),
  sun INTEGER NOT NULL DEFAULT 60 CHECK (sun >= 0 AND sun <= 1440),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

DROP TRIGGER IF EXISTS trg_schedule_templates_updated_at ON public.schedule_templates;
CREATE TRIGGER trg_schedule_templates_updated_at
  BEFORE UPDATE ON public.schedule_templates
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 6. schedule_overrides (unit: minutes for a single specific YYYY-MM-DD date)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.schedule_overrides (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  override_date DATE NOT NULL,
  available_minutes INTEGER NOT NULL CHECK (available_minutes >= 0 AND available_minutes <= 1440),
  note TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_schedule_overrides_user_date UNIQUE (user_id, override_date)
);

CREATE INDEX IF NOT EXISTS idx_schedule_overrides_user_date ON public.schedule_overrides (user_id, override_date);

DROP TRIGGER IF EXISTS trg_schedule_overrides_updated_at ON public.schedule_overrides;
CREATE TRIGGER trg_schedule_overrides_updated_at
  BEFORE UPDATE ON public.schedule_overrides
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
