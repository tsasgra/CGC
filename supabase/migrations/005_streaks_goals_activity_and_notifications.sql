-- =============================================================================
-- Migration 005: Streaks, Goal Scores, Study Activity Logs & Notifications
-- MiuLearn (StudyRoadmap) — PostgreSQL / Supabase
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. Track user learning streak on public.users
ALTER TABLE public.users
  ADD COLUMN IF NOT EXISTS current_streak integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS longest_streak integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS last_study_date date;

-- 2. Track per-course target exam score (aim) on public.courses
ALTER TABLE public.courses
  ADD COLUMN IF NOT EXISTS goal_score numeric(3,1) NOT NULL DEFAULT 8.0;

-- 3. Daily study activity logs (for calendar & streak verification)
CREATE TABLE IF NOT EXISTS public.study_activity_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  course_id uuid REFERENCES public.courses(id) ON DELETE SET NULL,
  study_date date NOT NULL,
  minutes_studied integer NOT NULL DEFAULT 0 CHECK (minutes_studied >= 0),
  topics_completed integer NOT NULL DEFAULT 0 CHECK (topics_completed >= 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, study_date)
);

CREATE INDEX IF NOT EXISTS idx_study_activity_logs_user_date
  ON public.study_activity_logs (user_id, study_date DESC);

ALTER TABLE public.study_activity_logs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users read own study_activity_logs" ON public.study_activity_logs;
CREATE POLICY "Users read own study_activity_logs"
  ON public.study_activity_logs FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users insert own study_activity_logs" ON public.study_activity_logs;
CREATE POLICY "Users insert own study_activity_logs"
  ON public.study_activity_logs FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users update own study_activity_logs" ON public.study_activity_logs;
CREATE POLICY "Users update own study_activity_logs"
  ON public.study_activity_logs FOR UPDATE
  TO authenticated
  USING ((SELECT auth.uid()) = user_id)
  WITH CHECK ((SELECT auth.uid()) = user_id);

-- 4. Per-user notifications (streak risk, milestones, exam countdown, review alerts)
CREATE TABLE IF NOT EXISTS public.notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  kind varchar(40) NOT NULL,
  title text NOT NULL,
  body text NOT NULL,
  target_path text NOT NULL DEFAULT '/roadmap',
  is_read boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_notifications_user_created
  ON public.notifications (user_id, created_at DESC);

ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users manage own notifications" ON public.notifications;
CREATE POLICY "Users manage own notifications"
  ON public.notifications FOR ALL
  TO authenticated
  USING ((SELECT auth.uid()) = user_id)
  WITH CHECK ((SELECT auth.uid()) = user_id);
