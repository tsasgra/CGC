-- =============================================================================
-- Migration 002: Base Courses, User Courses, Documents, Roadmap Topics,
--                Checkpoints, Assessment Attempts & Background Jobs
-- MiuLearn (StudyRoadmap) — PostgreSQL / Supabase
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 7. base_courses (scope: shared — Giải tích 1, Đại số, Giải tích 2)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.base_courses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code VARCHAR(32) NOT NULL UNIQUE,
  title VARCHAR(200) NOT NULL,
  symbol VARCHAR(16) NOT NULL DEFAULT '∫',
  accent_color VARCHAR(32) NOT NULL DEFAULT '#2563EB',
  description TEXT DEFAULT '',
  subject VARCHAR(100) DEFAULT 'Toán đại cương',
  pdf_url TEXT DEFAULT '',
  storage_path TEXT DEFAULT '',
  chapter_count INTEGER NOT NULL DEFAULT 0,
  topic_count INTEGER NOT NULL DEFAULT 0,
  estimated_total_minutes INTEGER NOT NULL DEFAULT 0,
  base_syllabus_tree JSONB NOT NULL DEFAULT '{"chapters": []}'::jsonb,
  sample_contents JSONB NOT NULL DEFAULT '{}'::jsonb,
  sample_quizzes JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

DROP TRIGGER IF EXISTS trg_base_courses_updated_at ON public.base_courses;
CREATE TRIGGER trg_base_courses_updated_at
  BEFORE UPDATE ON public.base_courses
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 8. courses (user courses)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.courses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  base_course_id UUID REFERENCES public.base_courses(id) ON DELETE SET NULL,
  title VARCHAR(255) NOT NULL,
  symbol VARCHAR(16) NOT NULL DEFAULT '∫',
  accent_color VARCHAR(32) NOT NULL DEFAULT '#2563EB',
  mode VARCHAR(30) NOT NULL DEFAULT 'shared_only'
    CHECK (mode IN ('shared_only', 'shared_plus_private', 'private_only')),
  exam_datetime TIMESTAMPTZ NOT NULL,
  daily_study_minutes INTEGER NOT NULL DEFAULT 45
    CHECK (daily_study_minutes >= 1 AND daily_study_minutes <= 1440),
  syllabus_tree JSONB,
  hidden_topic_ids JSONB NOT NULL DEFAULT '[]'::jsonb,
  strategy VARCHAR(30) NOT NULL DEFAULT 'normal'
    CHECK (strategy IN ('normal', 'cram_exam_focus')),
  is_demo BOOLEAN NOT NULL DEFAULT FALSE,
  status VARCHAR(20) NOT NULL DEFAULT 'draft'
    CHECK (status IN ('draft', 'active', 'completed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_courses_user_id ON public.courses (user_id);
CREATE INDEX IF NOT EXISTS idx_courses_user_status ON public.courses (user_id, status);
CREATE INDEX IF NOT EXISTS idx_courses_exam_datetime ON public.courses (exam_datetime);

DROP TRIGGER IF EXISTS trg_courses_updated_at ON public.courses;
CREATE TRIGGER trg_courses_updated_at
  BEFORE UPDATE ON public.courses
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 9. course_documents (user uploaded private documents)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.course_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id UUID NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  file_name VARCHAR(255) NOT NULL,
  mime_type VARCHAR(128) NOT NULL,
  file_type VARCHAR(20) NOT NULL CHECK (file_type IN ('pdf', 'docx', 'image', 'json')),
  file_role VARCHAR(30) NOT NULL DEFAULT 'auto'
    CHECK (file_role IN ('supplementary', 'exam_outline', 'syllabus_json', 'auto')),
  storage_path TEXT NOT NULL,
  file_url TEXT,
  file_size_bytes INTEGER NOT NULL DEFAULT 0,
  page_count INTEGER,
  status VARCHAR(20) NOT NULL DEFAULT 'processing'
    CHECK (status IN ('processing', 'ready', 'failed')),
  parsed_metadata JSONB DEFAULT '{}'::jsonb,
  error_message TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_course_documents_course_id ON public.course_documents (course_id);
CREATE INDEX IF NOT EXISTS idx_course_documents_user_id ON public.course_documents (user_id);

DROP TRIGGER IF EXISTS trg_course_documents_updated_at ON public.course_documents;
CREATE TRIGGER trg_course_documents_updated_at
  BEFORE UPDATE ON public.course_documents
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 10. roadmap_topics (flattened scheduled topic state for fast queries)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.roadmap_topics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id UUID NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  syllabus_topic_key VARCHAR(128) NOT NULL,
  chapter_id VARCHAR(128) NOT NULL,
  chapter_code VARCHAR(32) NOT NULL,
  chapter_title VARCHAR(255) NOT NULL,
  chapter_order INTEGER NOT NULL DEFAULT 1,
  topic_code VARCHAR(32) NOT NULL,
  title VARCHAR(255) NOT NULL,
  order_index INTEGER NOT NULL DEFAULT 1,
  prerequisites JSONB NOT NULL DEFAULT '[]'::jsonb,
  source_refs JSONB NOT NULL DEFAULT '[]'::jsonb,
  estimated_minutes INTEGER NOT NULL DEFAULT 30 CHECK (estimated_minutes >= 5),
  scheduled_date DATE,
  status VARCHAR(20) NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'in_progress', 'needs_review', 'completed', 'skipped')),
  overdue BOOLEAN NOT NULL DEFAULT FALSE,
  is_exam_focus BOOLEAN NOT NULL DEFAULT FALSE,
  is_hidden BOOLEAN NOT NULL DEFAULT FALSE,
  reschedule_count INTEGER NOT NULL DEFAULT 0,
  diagnostic_note TEXT,
  cached_summary JSONB,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_roadmap_topics_course_key UNIQUE (course_id, syllabus_topic_key)
);

CREATE INDEX IF NOT EXISTS idx_roadmap_topics_course_order ON public.roadmap_topics (course_id, order_index);
CREATE INDEX IF NOT EXISTS idx_roadmap_topics_schedule ON public.roadmap_topics (course_id, scheduled_date, status);
CREATE INDEX IF NOT EXISTS idx_roadmap_topics_overdue ON public.roadmap_topics (course_id, overdue) WHERE overdue = TRUE;

DROP TRIGGER IF EXISTS trg_roadmap_topics_updated_at ON public.roadmap_topics;
CREATE TRIGGER trg_roadmap_topics_updated_at
  BEFORE UPDATE ON public.roadmap_topics
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 11. checkpoints (chapter checkpoints & final checkpoint per course)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.checkpoints (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id UUID NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  chapter_id VARCHAR(128),
  chapter_order INTEGER,
  type VARCHAR(20) NOT NULL CHECK (type IN ('chapter', 'final')),
  title VARCHAR(255) NOT NULL,
  duration_minutes INTEGER NOT NULL DEFAULT 30,
  question_count INTEGER NOT NULL DEFAULT 12,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_checkpoints_course_id ON public.checkpoints (course_id);

DROP TRIGGER IF EXISTS trg_checkpoints_updated_at ON public.checkpoints;
CREATE TRIGGER trg_checkpoints_updated_at
  BEFORE UPDATE ON public.checkpoints
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 12. assessment_attempts (attempt_history)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.assessment_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  course_id UUID NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  topic_id UUID REFERENCES public.roadmap_topics(id) ON DELETE SET NULL,
  checkpoint_id UUID REFERENCES public.checkpoints(id) ON DELETE SET NULL,
  type VARCHAR(30) NOT NULL
    CHECK (type IN ('diagnostic', 'micro_quiz', 'chapter_checkpoint', 'final_checkpoint')),
  title VARCHAR(255) NOT NULL DEFAULT '',
  questions_snapshot JSONB NOT NULL DEFAULT '[]'::jsonb,
  draft_answers JSONB NOT NULL DEFAULT '[]'::jsonb,
  submitted_answers JSONB,
  results JSONB,
  weak_topics JSONB,
  gap_report_by_chapter JSONB,
  topic_evaluations JSONB,
  score_percent NUMERIC(5,2),
  readiness_score NUMERIC(5,2),
  passed BOOLEAN,
  include_skipped BOOLEAN NOT NULL DEFAULT FALSE,
  auto_submitted_by_timer BOOLEAN NOT NULL DEFAULT FALSE,
  started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at TIMESTAMPTZ,
  submitted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_attempts_user_id ON public.assessment_attempts (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_attempts_course_type ON public.assessment_attempts (course_id, type);
CREATE INDEX IF NOT EXISTS idx_attempts_topic_id ON public.assessment_attempts (topic_id);
CREATE INDEX IF NOT EXISTS idx_attempts_checkpoint_id ON public.assessment_attempts (checkpoint_id);

DROP TRIGGER IF EXISTS trg_assessment_attempts_updated_at ON public.assessment_attempts;
CREATE TRIGGER trg_assessment_attempts_updated_at
  BEFORE UPDATE ON public.assessment_attempts
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 13. background_jobs (async tracking for AI ingest / merge / build)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.background_jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  course_id UUID NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  document_id UUID REFERENCES public.course_documents(id) ON DELETE SET NULL,
  type VARCHAR(30) NOT NULL CHECK (type IN ('doc_ingest', 'syllabus_merge', 'syllabus_build')),
  status VARCHAR(20) NOT NULL DEFAULT 'queued'
    CHECK (status IN ('queued', 'processing', 'completed', 'failed')),
  progress INTEGER NOT NULL DEFAULT 0 CHECK (progress >= 0 AND progress <= 100),
  result JSONB,
  error_message TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_background_jobs_course_id ON public.background_jobs (course_id, created_at DESC);

DROP TRIGGER IF EXISTS trg_background_jobs_updated_at ON public.background_jobs;
CREATE TRIGGER trg_background_jobs_updated_at
  BEFORE UPDATE ON public.background_jobs
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
