# Vai trò 3: Frontend 1 — Core Setup, Auth, Wizard (00→02) & Roadmap/Schedule (03) (Người 3)

> **Tài liệu gốc:** [`PROJECT_OVERVIEW.md`](./PROJECT_OVERVIEW.md) · [`WORKFLOW.md`](./WORKFLOW.md) · [`StudyRoadmap_API_Design.xlsx`](./StudyRoadmap_API_Design.xlsx) (Sheet **`Backend API`**)

---

## 1. Phạm vi sở hữu & Quyền kiểm soát
- **Thư mục/file sở hữu trong `frontend/`:**
  - Cấu hình gốc: `vite.config.ts`, `vercel.json`, `.env.example`, `src/App.tsx`, `src/main.tsx`, `src/lib/axios.ts`, `DEPLOY_FRONTEND_VERCEL.md`
  - Types & Stores: `src/types/auth.ts`, `src/types/course.ts`, `src/types/roadmap.ts`, `src/stores/useAuthStore.ts`, `src/stores/useCourseStore.ts`
  - Services: `src/services/authService.ts`, `src/services/courseService.ts`, `src/services/roadmapService.ts`
  - Components: `src/components/setup/*`, `src/components/roadmap/*`
  - Pages: `LandingPage.tsx`, `LoginPage.tsx`, `RegisterPage.tsx`, `OnboardingPage.tsx`, `CourseSetupPage.tsx`, `RoadmapPage.tsx`, `SchedulePage.tsx`, `LibraryPage.tsx`, `ProfilePage.tsx`
- **Không sửa trực tiếp:** `components/ui/*`, `components/common/*`, `components/learn/*`, `components/assessment/*`, và các trang Learning/Quiz/Checkpoint của **Người 4 (FE2)**.
- **Công nghệ chính:** React 18/19 + TypeScript + Vite + Tailwind CSS + `react-router-dom` + `zustand` + `axios` + `lucide-react` + `dayjs`.

---

## 2. Danh sách công việc chi tiết theo thứ tự ưu tiên

### Giai đoạn 1 — Khởi tạo dự án & Khung Routing / Auth
- [ ] Khởi tạo `frontend/` (React + Vite + TypeScript + Tailwind), cấu hình path alias `@/` giống repo **Moji**, tạo `vercel.json` (SPA fallback rewrite `/* -> /index.html`).
- [ ] Khai báo sẵn **toàn bộ routes** trong `src/App.tsx` (kể cả placeholder routes của FE2: `/courses/:id/learn/:topicId`, `/courses/:id/quiz/:attemptId`, `/courses/:id/checkpoint/:checkpointId`, `/courses/:id/diagnostic`) + `ProtectedRoute` để cả 2 FE chạy độc lập không sửa chồng `App.tsx`.
- [ ] Xây dựng `src/lib/axios.ts` (gắn Bearer Access Token, interceptor bắt `401` → tự gọi `POST /api/auth/refresh` có `withCredentials: true` → retry request; lỗi `403` → logout về `/login`) & `useAuthStore.ts`.
- [ ] **Auth Pages (`/login`, `/register`, Quên mật khẩu):**
  - Đăng ký (`firstName`, `lastName`, `username`, `email`, `password`) → tự chuyển `/onboarding`.
  - Đăng nhập (`username/email` + `password`) → điều hướng theo `onboardingCompleted`.
  - Luồng quên mật khẩu & đặt lại mật khẩu (`POST /auth/forgot-password`, `POST /auth/reset-password`).
- [ ] **Onboarding (`/onboarding`):** Wizard 3 bước chọn thẻ `A/B/C/D` (đối tượng, mục tiêu điểm, phong cách học, khung giờ, đoạn chat kiến thức đã biết, thiết lập phút rảnh `T2–CN`) → gọi `POST /api/onboarding`.

### Giai đoạn 2 — Luồng Core MVP: Screen 00, 01, 02 & 03
- [ ] **Screen 00 — Trang mục lục luồng học (`LandingPage.tsx`):**
  - Layout tổng quan 3 nhóm (`01 Chuẩn bị`, `02 Học từng bài`, `03 Điều chỉnh`) giống thiết kế MiuLearn.
  - Nút **"Bắt đầu học thử"** gọi `POST /api/courses/demo` → điều hướng thẳng vào lộ trình mẫu Giải tích 1.
- [ ] **Screen 01 — Chọn môn & Ngày giờ thi (`CourseSetupPage.tsx` - Tab `Chọn môn`):**
  - Gọi `GET /api/library/courses` hiển thị 3 thẻ môn mẫu (**Giải tích 1 `∫`**, **Đại số `Σ`**, **Giải tích 2 `∂`**).
  - Input chọn **Ngày & giờ thi** (`examDateTime`), chọn nhanh chips thời lượng học mỗi ngày (**`30 phút` | `45 phút` | `60 phút` | `90 phút`**).
  - Nút **"Tiếp tục →"** (`POST /api/courses`) & link **"▷ Thử với lộ trình mẫu"** (`POST /api/courses/demo`).
- [ ] **Screen 02 — Nhập tài liệu & Tự đánh giá kiến thức (`CourseSetupPage.tsx` - Tab `Nhập tài liệu`):**
  - Dropzone kéo thả **`PDF, DOCX, ảnh hoặc JSON`** (`POST /api/courses/:courseId/documents`) + chọn vai trò file (`auto` / bổ sung / đề cương / JSON) + polling tiến độ `GET /api/courses/:courseId/jobs/:jobId` + chạy `POST /api/courses/:courseId/syllabus/build`.
  - Thẻ đề cương mẫu (`Giải tích 1 · Đề cương mẫu · 3 chương · 12 chủ đề · Đã có sẵn`).
  - Checklist **"Bạn đã học phần nào?"** (`5/12 chủ đề`): hỗ trợ tick **cả chương** (`knownChapterIds`) hoặc **từng chủ đề** (`knownTopicIds`).
  - Nút **"Tạo lộ trình →"** gọi `POST /api/roadmap/:courseId/generate` (`assessmentMode: 'self_assess'`) → hiển thị cảnh báo nếu `capacityCheck.isSufficient === false` kèm 3 gợi ý → chuyển sang Screen 03.
- [ ] **Screen 03 — Lộ trình học tập & Dashboard (`RoadmapPage.tsx`):**
  - **Hero Banner:** Dropdown chuyển môn (`GET /api/courses`), ngày thi & đếm ngược (`Thi ngày 09/01/2027 · Còn 14 ngày`), thanh tiến độ (`42%`, `5/12 chủ đề · Còn 5 giờ 47 phút`), mascot MiuLearn.
  - **Cột trái (`Lộ trình học tập`):** Accordion từng chương (badge `Hoàn thành` / `Đang học`, `4/4 chủ đề · 2 giờ 15 phút`), danh sách chủ đề với icon trạng thái, chủ đề hiện tại nổi bật kèm nút **"Học tiếp →"** dẫn sang Screen 04 của FE2; hiển thị mờ các chủ đề `skipped` kèm nút **Khôi phục** (`PATCH /roadmap/:courseId/topics/:topicId/restore`).
  - **Nút `Cá nhân hóa 🎛`:** Mở `PersonalizeModal` chỉnh nhanh `examDateTime`, `dailyStudyMinutes` (`PATCH /api/courses/:courseId`) hoặc lịch tuần → cập nhật lộ trình ngay.
  - **Cột phải — Widget `Tuần này` & `Hôm nay`:** Dải ngày `T2 → CN` từ `weekStrip` (trạng thái tick ✓ / chấm • / quá hạn / nghỉ), danh sách bài học hôm nay (`todayTasks`, báo **Ngày nghỉ** nếu `0 phút`).
  - **Cột phải — Widget `Lịch thi`:** Gọi `GET /api/courses/exam-schedule` hiển thị tất cả môn sắp thi kèm giờ thi & số ngày còn lại.

### Giai đoạn 3 — Quản lý lịch rảnh, Xử lý lỡ buổi, Thư viện, Hồ sơ & Deploy
- [ ] **Xử lý chậm tiến độ (`OverdueModal.tsx`):**
  - Banner cảnh báo bài quá hạn trên Dashboard/Roadmap + Tab *"Quá hạn"* (`GET /api/overdue`).
  - Nút nhanh **"Dời sang ngày mai"** (`quickAction: 'shift_tomorrow'`) + chọn lẻ/hàng loạt theo 3 hướng: đẩy ngày (`merge` kèm popup xác nhận quá tải `409` / `cascade`), đẩy tuần (`reschedule-week`), bỏ qua (`skip` kèm popup cảnh báo mất gốc prerequisite `409`).
- [ ] **Quản lý lịch rảnh (`/schedule` — `SchedulePage.tsx`):**
  - Chỉnh **Weekly Template** (`T2–CN`, `0 phút` = ngày nghỉ → `PUT /api/schedule/weekly`) và **Daily Override** cho từng ngày cụ thể (`PUT/DELETE /api/schedule/overrides/:date`), hiển thị `capacityWarning` ngay khi lưu.
- [ ] **Thư viện (`/library` — `LibraryPage.tsx`):** Danh sách môn mẫu, modal xem trước mục lục `Base Syllabus Tree` và nút tạo khóa từ môn đó.
- [ ] **Hồ sơ cá nhân (`/profile` — `ProfilePage.tsx`):** Sửa tên/trường/ngành (`PATCH /users/me`), upload avatar (`POST /users/me/avatar`), biểu đồ thống kê (`GET /users/me/stats`), bảng lịch sử làm bài (`GET /users/me/attempts`, bấm vào mở trang xem lại của FE2), nút sửa khảo sát Onboarding, `[Optional]` bật/tắt email nhắc học.
- [ ] **Deploy:** Đẩy lên **Vercel**, cấu hình `VITE_API_URL` trỏ về Backend trên Render, test CORS & refresh cookie trên production.

---

## 3. Điểm phối hợp (Handoffs) & Quy ước Git
- **Nhận từ Người 4 (FE2):** `components/ui/*` (shadcn/ui), `Navbar.tsx`, `StatusPill`, và quy ước route params cho Screen 04 (`/learn/:topicId`), Screen 05 (`/quiz/:attemptId`), Checkpoint (`/checkpoint/:checkpointId`).
- **Nhận từ Người 1 (BE) & Người 2 (AI/PDF):** Mock JSON mẫu ngay Mốc 1 (`docs/schema-examples/giai-tich-1.sample.json`) để code Screen 01–03 không cần chờ BE xong hết.
- **Nhánh Git đề xuất:** `fe1/init-auth-onboarding` → `fe1/setup-wizard-00-02` → `fe1/roadmap-03-schedule-overdue` → `fe1/library-profile` → merge vào `dev`.
