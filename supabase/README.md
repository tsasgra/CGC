# MiuLearn — Supabase Database Migrations & Seed

- **Project ID:** `rwqroehvirbdxuttbglf`
- **Supabase URL:** `https://rwqroehvirbdxuttbglf.supabase.co`
- **Publishable Key:** `sb_publishable_2-IQEP8p9EYB6a1umhdzAw_fw6qYvhy`
- **SQL Editor:** https://supabase.com/dashboard/project/rwqroehvirbdxuttbglf/sql/new

## 1. Run Migrations in Order

Run the SQL files inside `supabase/migrations/` sequentially in the **Supabase SQL Editor** (or via Supabase CLI `supabase db push`):

1. `001_initial_auth_and_schedule.sql` — `users`, `refresh_tokens`, `password_reset_tokens`, `onboarding_profiles`, `schedule_templates`, `schedule_overrides`.
2. `002_courses_roadmap_assessments.sql` — `base_courses`, `courses`, `course_documents`, `roadmap_topics`, `checkpoints`, `assessment_attempts`, `background_jobs`.
3. `003_pgvector_document_chunks.sql` — enables `pgvector`, creates `document_chunks` with strict `scope` (`shared` vs `private`) isolation check constraint, HNSW vector index, and `match_document_chunks` RPC.
4. `004_storage_buckets_and_rls.sql` — provisions `shared-pdfs`, `private-docs`, and `avatars` Storage buckets plus RLS policies.

## 2. Seed Base Courses (`Giải tích 1`, `Đại số`, `Giải tích 2`)

Ensure `backend/.env` has `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`, then run:

```bash
cd backend
npm run seed
```

> If Role 2 has placed `docs/schema-examples/giai-tich-1.sample.json`, `dai-so.sample.json`, or `giai-tich-2.sample.json`, the seed script automatically picks them up and merges them into `base_courses`.
