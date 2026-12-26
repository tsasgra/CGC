# Vai trò 1: Backend & Database Lead (Người 1 — 1 Backend duy nhất)

> **Tài liệu gốc:** [`PROJECT_OVERVIEW.md`](./PROJECT_OVERVIEW.md) · [`WORKFLOW.md`](./WORKFLOW.md) · [`StudyRoadmap_API_Design.xlsx`](./StudyRoadmap_API_Design.xlsx) (Sheet **`Backend API`**)

---

## 1. Phạm vi sở hữu & Quyền kiểm soát
- **Thư mục sở hữu hoàn toàn:**
  - `backend/` (Node.js + Express.js)
  - `supabase/` (PostgreSQL migrations, `pgvector` table, Storage policies, seed scripts)
  - `DEPLOY_BACKEND_RENDER.md`
- **Không sửa trực tiếp:** `frontend/` và `ai-service/` (giao tiếp qua REST contract & `x-internal-api-key`).
- **Công nghệ & Packages chính:**
  - `express`, `cors`, `cookie-parser`, `dotenv`, `helmet`, `express-rate-limit`
  - `bcrypt`, `jsonwebtoken`, `zod`, `dayjs`, `multer`, `pdf-lib`, `axios`
  - `@supabase/supabase-js`, `swagger-ui-express`, *(tùy chọn: `bullmq` / `ioredis` hoặc DB-backed async job, `resend` / `nodemailer`, `node-cron`)*

---

## 2. Thiết kế Database (`supabase/migrations/`)

Thiết kế các bảng PostgreSQL cốt lõi (ưu tiên dùng `jsonb` linh hoạt cho syllabus & lịch học đúng theo đề xuất kỹ thuật):

1. `users`: `id`, `first_name`, `last_name`, `display_name`, `username` (unique), `email` (unique), `password_hash`, `avatar_url`, `school`, `major`, `onboarding_completed`, `notification_settings` (`jsonb`), `created_at`.
2. `refresh_tokens` & `password_reset_tokens`: lưu hash token, `expires_at`, `revoked_at`.
3. `onboarding_profiles`: `user_id`, `learner_type`, `goal_level`, `study_style`, `preferred_time_slot`, `prior_knowledge_note`.
4. `schedule_templates` & `schedule_overrides`:
   - `schedule_templates`: `user_id`, `default_daily_minutes` (`30|45|60|90`), `mon..sun` (đơn vị **phút**, `0` = ngày nghỉ).
   - `schedule_overrides`: `user_id`, `override_date` (unique cùng `user_id`), `available_minutes`, `note`.
5. `base_courses`: `id`, `code`, `title` (`Giải tích 1`, `Đại số`, `Giải tích 2`), `symbol` (`∫`, `Σ`, `∂`), `accent_color`, `pdf_url`, `base_syllabus_tree` (`jsonb`), `sample_contents` (`jsonb`), `sample_quizzes` (`jsonb`).
6. `courses`: `id`, `user_id`, `base_course_id`, `title`, `mode` (`shared_only | shared_plus_private | private_only`), `exam_datetime` (`timestamptz`), `daily_study_minutes`, `syllabus_tree` (`jsonb`), `is_demo`, `status`.
7. `course_documents`: `id`, `course_id`, `user_id`, `file_name`, `file_type` (`pdf|docx|image|json`), `file_role` (`supplementary|exam_outline|syllabus_json|auto`), `storage_path`, `status` (`processing|ready|failed`).
8. `roadmap_topics` (hoặc tách bảng chuẩn để query nhanh lịch/quá hạn): `id`, `course_id`, `chapter_id`, `chapter_code`, `chapter_title`, `topic_code` (vd `"2.2"`), `title`, `order_index`, `prerequisites` (`jsonb`), `estimated_minutes`, `scheduled_date`, `status` (`pending|in_progress|needs_review|completed|skipped`), `overdue`, `is_exam_focus`, `reschedule_count`, `diagnostic_note`, `cached_summary` (`jsonb` — gồm `summaryMarkdownLaTeX`, `keyFormulasLaTeX`, `workedExamples`, `citations`).
9. `checkpoints`: `id`, `course_id`, `chapter_id` (null nếu là Final), `type` (`chapter|final`), `title`, `duration_minutes`.
10. `assessment_attempts` (`attempt_history`): `id`, `user_id`, `course_id`, `topic_id?`, `checkpoint_id?`, `type` (`diagnostic|micro_quiz|chapter_checkpoint|final_checkpoint`), `questions_snapshot` (`jsonb`), `draft_answers` (`jsonb`), `submitted_answers` (`jsonb`), `results` (`jsonb`), `score_percent`, `readiness_score?`, `passed?`, `started_at`, `expires_at`, `submitted_at`.
11. `background_jobs`: `id`, `user_id`, `course_id`, `type`, `status` (`queued|processing|completed|failed`), `progress`, `result` (`jsonb`), `error_message`.
12. `document_chunks` (`pgvector`): `id`, `scope` (`shared|private`), `base_course_id`, `user_id`, `course_id`, `document_id`, `file_name`, `page_number`, `content`, `embedding` (`vector(768)` hoặc kích thước theo model embedding Gemini).

---

## 3. Danh sách công việc theo thứ tự ưu tiên (58 Endpoints)

### Giai đoạn 1 — Khởi tạo, DB & API mở khóa cho Frontend (Ưu tiên cao nhất)
- [ ] Khởi tạo `backend/` theo cấu trúc Moji (`controllers`, `routes`, `services`, `middlewares`, `models`, `libs`, `utils`, `swagger.json`).
- [ ] Chạy migrations `001 → 004` trên Supabase, tạo 3 Storage buckets (`shared-pdfs`, `private-docs`, `avatars`).
- [ ] **`/api/auth`** (6 core): `POST /register`, `POST /login`, `POST /logout`, `POST /refresh`, `POST /forgot-password`, `POST /reset-password`.
- [ ] **`/api/users`** (5 core): `GET /me`, `PATCH /me`, `POST /me/avatar`, `GET /me/stats`, `GET /me/attempts`.
- [ ] **`/api/onboarding`** (3): `GET /`, `POST /`, `PATCH /`.
- [ ] **`/api/library`** (2): `GET /courses` (3 môn mẫu + symbol/color), `GET /courses/:baseCourseId`.
- [ ] **`POST /api/courses/demo`**: Clone ngay lộ trình mẫu **Giải tích 1** (`5/12` chủ đề đã xong) từ file JSON Người 2 bàn giao → giúp 2 bạn FE có API thật test ngay!

### Giai đoạn 2 — Luồng cốt lõi Core MVP (Screen 01 → 05)
- [ ] **`/api/courses`**:
  - `GET /`, `GET /exam-schedule`, `POST /` (nhận `examDateTime` + `dailyStudyMinutes`), `GET /:courseId`, `PATCH /:courseId` (cá nhân hóa), `DELETE /:courseId`.
  - `POST /:courseId/documents` (Multer hỗ trợ **`PDF, DOCX, ảnh, JSON`**; check dung lượng & số trang; đẩy job gọi `ai-service`), `DELETE /:courseId/documents/:docId`.
  - `POST /:courseId/syllabus/build` & `GET /:courseId/jobs/:jobId` + webhook `POST /api/internal/ai-callback`.
- [ ] **Viết thuật toán cốt lõi `roadmapScheduler.js`:**
  - Đầu vào: `syllabus_tree`, tự đánh giá (`knownChapterIds`, `knownTopicIds` → đánh dấu `completed` trực tiếp khi `assessmentMode = 'self_assess'`) hoặc kết quả Diagnostic, `weeklyTemplate` + `dailyOverrides` (phút), `examDateTime`.
  - Bảo toàn thứ tự `prerequisites`, chèn mốc Chapter/Final Checkpoints, giữ nguyên `completed`/`skipped` khi tính lại.
  - Tính `capacityCheck` (`requiredMinutes`, `availableMinutes`, `shortfallMinutes`, 3 gợi ý xử lý).
- [ ] **`/api/roadmap` & `/api/dashboard`**:
  - `POST /roadmap/:courseId/generate`, `GET /roadmap/:courseId` (trả đầy đủ `remainingEstimatedMinutes`, `chapter.status`, `isCurrentNext`, `weekStrip`, `todayTasks`, `overdueTopics`).
  - `GET /roadmap/:courseId/topics/:topicId` (tự chuyển `pending → in_progress`, đọc cache trước khi gọi `/ai/content/topic-summary`, trả kèm `workedExamples` & `chapterSidebar`).
  - `PATCH /roadmap/:courseId/topics/:topicId/restore`.
  - `GET /dashboard` (tự đồng bộ cờ `overdue`, co giãn bài hôm nay / báo ngày nghỉ `0 phút`).
- [ ] **`/api/quizzes` (Screen 05):**
  - `POST /topics/:topicId/start` (mặc định `3` câu kèm `hintLaTeX`, trả `savedAnswers` nếu đang làm dở).
  - `PATCH /attempts/:attemptId/answers` (lưu nháp đáp án khi chuyển câu / quay về bài học).
  - `POST /attempts/:attemptId/submit` (đạt `>= 80%` → tự `completed`; `< 80%` → gắn `needs_review` & tự xếp lịch ôn lại `autoRescheduledReview`).
  - `GET /attempts/:attemptId`.

### Giai đoạn 3 — Lịch rảnh, Quá hạn, Checkpoints & Deploy
- [ ] **`/api/schedule`** (4): `GET /`, `PUT /weekly`, `PUT /overrides/:date`, `DELETE /overrides/:date` (mỗi lần lưu tự động gọi `roadmapScheduler.js` tính lại lộ trình).
- [ ] **`/api/overdue`** (4): `GET /`, `POST /:courseId/reschedule-day` (hỗ trợ nút nhanh `quickAction: 'shift_tomorrow'` + `merge`/`cascade` + `examDeadlineCheck`), `POST /:courseId/reschedule-week`, `POST /:courseId/skip` (cảnh báo prerequisite `409` nếu chưa confirm).
- [ ] **`/api/checkpoints`** (4): `POST /:checkpointId/start` (lưu `expiresAt` chống gian lận timer), `POST /attempts/:attemptId/submit` (gắn `needs_review` cho topic sai ở Chapter Checkpoint; tính `Readiness Score` & `gapReport` ở Final Checkpoint), `GET /attempts/:attemptId`, `POST /attempts/:attemptId/revision-roadmap`.
- [ ] **Deploy:** Cấu hình `Dockerfile`, `.env.example`, CORS cho domain Vercel, deploy lên **Render** và kiểm thử toàn bộ trên Swagger/Postman.

### Giai đoạn 4 — Hạng mục `[Optional]` (làm sau khi luồng chính chạy ổn)
- [ ] `/api/diagnostic/*` (4 endpoints — bật khi muốn AI test đầu vào thay vì chỉ tự đánh giá).
- [ ] `POST /api/roadmap/:courseId/topics/:topicId/ask` (hỏi đáp AI theo ngữ cảnh bài học).
- [ ] `POST /api/auth/google`, `PATCH /api/users/me/notifications`, `POST /api/internal/cron/overdue-daily`, `POST /api/internal/cron/study-reminders`.

---

## 4. Điểm phối hợp (Handoffs) & Quy ước Git
- **Nhận từ Người 2 (AI/PDF):** File JSON mẫu 3 môn (`giai-tich-1.sample.json`, `dai-so.sample.json`, `giai-tich-2.sample.json`) để chạy seed vào `base_courses`, và URL + `x-internal-api-key` của `ai-service`.
- **Bàn giao cho Người 3 & 4 (FE):** URL Backend dev/staging, `swagger.json` chuẩn hóa đúng response shape trong `StudyRoadmap_API_Design.xlsx`, đặc biệt mở sớm `/auth`, `/library`, `/courses/demo`, `/roadmap/:id`, `/quizzes`.
- **Nhánh Git đề xuất:** `be/setup-db-auth` → `be/courses-scheduler` → `be/quizzes-overdue-checkpoints` → merge vào `dev`.
