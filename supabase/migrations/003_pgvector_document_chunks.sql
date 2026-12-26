-- =============================================================================
-- Migration 003: pgvector & document_chunks (scope: shared vs private isolation)
-- MiuLearn (StudyRoadmap) — PostgreSQL / Supabase
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS vector;

-- -----------------------------------------------------------------------------
-- 14. document_chunks (vector store for Hybrid RAG)
--     Gemini text-embedding-004 outputs 768-dim vectors.
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.document_chunks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  scope VARCHAR(16) NOT NULL CHECK (scope IN ('shared', 'private')),
  base_course_id UUID REFERENCES public.base_courses(id) ON DELETE CASCADE,
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  course_id UUID REFERENCES public.courses(id) ON DELETE CASCADE,
  document_id UUID REFERENCES public.course_documents(id) ON DELETE CASCADE,
  file_name VARCHAR(255) NOT NULL,
  page_number INTEGER NOT NULL DEFAULT 1,
  chunk_index INTEGER NOT NULL DEFAULT 0,
  content TEXT NOT NULL,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  embedding vector(768),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT chk_document_chunks_scope_isolation CHECK (
    (scope = 'shared' AND base_course_id IS NOT NULL AND user_id IS NULL)
    OR
    (scope = 'private' AND user_id IS NOT NULL AND course_id IS NOT NULL)
  )
);

CREATE INDEX IF NOT EXISTS idx_document_chunks_shared
  ON public.document_chunks (base_course_id)
  WHERE scope = 'shared';

CREATE INDEX IF NOT EXISTS idx_document_chunks_private
  ON public.document_chunks (user_id, course_id, document_id)
  WHERE scope = 'private';

-- HNSW cosine similarity index for fast RAG retrieval
CREATE INDEX IF NOT EXISTS idx_document_chunks_embedding_hnsw
  ON public.document_chunks
  USING hnsw (embedding vector_cosine_ops);

-- -----------------------------------------------------------------------------
-- Helper RPC: match_document_chunks (enforces strict shared + private isolation)
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.match_document_chunks(
  query_embedding vector(768),
  p_user_id UUID,
  p_course_id UUID,
  p_base_course_id UUID DEFAULT NULL,
  p_scopes TEXT[] DEFAULT ARRAY['shared', 'private'],
  p_match_count INTEGER DEFAULT 6
)
RETURNS TABLE (
  chunk_id UUID,
  content TEXT,
  similarity DOUBLE PRECISION,
  scope VARCHAR(16),
  file_name VARCHAR(255),
  page_number INTEGER,
  document_id UUID
)
LANGUAGE SQL
STABLE
AS $$
  SELECT
    dc.id AS chunk_id,
    dc.content,
    1 - (dc.embedding <=> query_embedding) AS similarity,
    dc.scope,
    dc.file_name,
    dc.page_number,
    dc.document_id
  FROM public.document_chunks dc
  WHERE dc.embedding IS NOT NULL
    AND (
      ('shared' = ANY(p_scopes) AND dc.scope = 'shared' AND p_base_course_id IS NOT NULL AND dc.base_course_id = p_base_course_id)
      OR
      ('private' = ANY(p_scopes) AND dc.scope = 'private' AND dc.user_id = p_user_id AND dc.course_id = p_course_id)
    )
  ORDER BY dc.embedding <=> query_embedding
  LIMIT GREATEST(1, LEAST(p_match_count, 30));
$$;
