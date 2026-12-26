-- =============================================================================
-- Migration 004: Supabase Storage Buckets & Row-Level Security Policies
-- MiuLearn (StudyRoadmap) — PostgreSQL / Supabase
-- =============================================================================

-- Create the 3 required Storage buckets: shared-pdfs, private-docs, avatars
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  (
    'shared-pdfs',
    'shared-pdfs',
    TRUE,
    52428800,
    ARRAY['application/pdf']
  ),
  (
    'private-docs',
    'private-docs',
    FALSE,
    20971520,
    ARRAY[
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'image/jpeg',
      'image/png',
      'image/webp',
      'application/json'
    ]
  ),
  (
    'avatars',
    'avatars',
    TRUE,
    5242880,
    ARRAY['image/jpeg', 'image/png', 'image/webp']
  )
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- Public read policies for shared-pdfs & avatars (backend uses service_role key for all writes)
DROP POLICY IF EXISTS "Public read shared-pdfs" ON storage.objects;
CREATE POLICY "Public read shared-pdfs"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'shared-pdfs');

DROP POLICY IF EXISTS "Public read avatars" ON storage.objects;
CREATE POLICY "Public read avatars"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'avatars');

-- Enable RLS on application tables (service_role key bypasses RLS; protects anon key exposure)
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.refresh_tokens ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.password_reset_tokens ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.onboarding_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.schedule_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.schedule_overrides ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.base_courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.course_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.roadmap_topics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.checkpoints ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assessment_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.background_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.document_chunks ENABLE ROW LEVEL SECURITY;

-- Public read-only access to base_courses catalog
DROP POLICY IF EXISTS "Public read base_courses" ON public.base_courses;
CREATE POLICY "Public read base_courses"
  ON public.base_courses FOR SELECT
  USING (TRUE);
