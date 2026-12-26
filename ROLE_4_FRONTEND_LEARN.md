# Vai trò 4: Frontend 2 — UI Kit, KaTeX, Learning (04), Quiz (05) & Checkpoints (Người 4)

> **Tài liệu gốc:** [`PROJECT_OVERVIEW.md`](./PROJECT_OVERVIEW.md) · [`WORKFLOW.md`](./WORKFLOW.md) · [`StudyRoadmap_API_Design.xlsx`](./StudyRoadmap_API_Design.xlsx) (Sheet **`Backend API`**)

---

## 1. Phạm vi sở hữu & Quyền kiểm soát
- **Thư mục/file sở hữu trong `frontend/`:**
  - Design System & Shared Components: `src/index.css`, `components.json`, `public/mascots/*`, `src/components/ui/*` (shadcn/ui), `src/components/common/*` (`Navbar.tsx`, `MathRenderer.tsx`, `CitationBadge.tsx`, `StatusPill.tsx`, `LoadingSkeleton.tsx`)
  - Types & Stores: `src/types/learn.ts`, `src/types/assessment.ts`, `src/stores/useQuizStore.ts`
  - Services: `src/services/learnService.ts`, `src/services/quizService.ts`
  - Components: `src/components/learn/*`, `src/components/assessment/*`
  - Pages: `LearnTopicPage.tsx`, `MicroQuizPage.tsx`, `CheckpointPage.tsx`, `DiagnosticPage.tsx`
- **Không sửa trực tiếp:** `src/App.tsx`, `src/lib/axios.ts`, và thư mục `setup/`, `roadmap/` của **Người 3 (FE1)**.
- **Công nghệ & Packages chính:** `katex`, `react-markdown`, `remark-math`, `rehype-katex`, `shadcn/ui` (Radix UI + Tailwind CSS), `lucide-react`, `zustand`.

---

## 2. Danh sách công việc chi tiết theo thứ tự ưu tiên

### Giai đoạn 1 — Design System chung & Bộ hiển thị Toán học KaTeX (Mốc 1 — ưu tiên cao nhất để FE1 tái sử dụng)
- [ ] Cài đặt & thiết lập **Design System MiuLearn** trên `tailwind` + `shadcn/ui` (`Button`, `Card`, `Badge`, `Dialog`, `Progress`, `Checkbox`, `Tabs`, `Toast`, `Skeleton`):
  - Bảng màu chuẩn theo mockups: nền xanh nhạt `#F5F7FB`, primary blue `#2563EB`, xanh lá hoàn thành `#16A34A`, vàng gợi ý `#FEF9C3`/`#B45309`, thẻ bo tròn `rounded-2xl` bóng mềm.
- [ ] Xây dựng `Navbar.tsx` dùng chung toàn app (`Logo MiuLearn`, 5 tab `Chọn môn | Tài liệu | Lộ trình | Bài học | Kiểm tra`, menu User avatar + logout).
- [ ] **Xây dựng `MathRenderer.tsx` (KaTeX) — trái tim của UI môn Toán:**
  - Hỗ trợ cả Markdown + inline math (`$...$`) + block math (`$$...$$`).
  - Xử lý an toàn lỗi parse (`throwOnError: false`) để 1 ký tự LaTeX lỗi không làm trắng trang.
  - Xử lý `overflow-x-auto` cho công thức dài trên màn hình nhỏ.
  - Test kỹ với file mẫu `docs/schema-examples/giai-tich-1.sample.json` từ **Người 2 (AI/PDF)** (kiểm tra `\int`, `\sum`, `\partial`, `\frac`, ma trận `\begin{pmatrix}...\end{pmatrix}`).
- [ ] Bàn giao ngay nhánh `fe2/ui-katex` vào `dev` để **Người 3 (FE1)** sử dụng đồng bộ.

### Giai đoạn 2 — Luồng Core MVP: Screen 04 (Học chủ đề) & Screen 05 (Kiểm tra nhanh)
- [ ] **Screen 04 — Màn hình học 1 chủ đề (`LearnTopicPage.tsx` — `/courses/:id/learn/:topicId`):**
  - Gọi `GET /api/roadmap/:courseId/topics/:topicId` (tự chuyển `pending → in_progress`).
  - Breadcrumb (`← Về lộ trình | Giải tích 1 > Chương 2 > Các quy tắc tính đạo hàm`).
  - **Thẻ bài học chính:**
    - Badge mã chủ đề (**`CHỦ ĐỀ 2.2`**), thời lượng (`45 phút`), nhãn **`AI-generated`** rõ ràng.
    - Khối **Kiến thức chính** (render qua `MathRenderer`).
    - **`FormulaHighlightBox.tsx`:** Khung xanh nhạt nổi bật hiển thị các công thức trọng tâm (`keyFormulasLaTeX`, vd `(x^n)' = n x^{n-1}`, `(uv)' = u'v + uv'`).
    - **`WorkedExampleCard.tsx`:** Khối **`💡 Ví dụ minh họa`** hiển thị đề bài, từng bước lời giải (`stepsLaTeX`) và kết quả cuối (`finalAnswerLaTeX`) bằng KaTeX.
    - **`CitationBadge.tsx`:** Footer trích dẫn nguồn chính xác (`📄 Giải tích 1 · Tài liệu mẫu, trang 6`) — có popover xem đoạn trích `excerpt`.
    - Hai nút hành động dưới cùng: **"Về lộ trình"** và **"Kiểm tra nhanh →"** (gọi `POST /api/quizzes/topics/:topicId/start` → điều hướng sang Screen 05).
  - **Cột phải — `ChapterSidebar.tsx`:** Tiến độ chương hiện tại (`1/4 chủ đề đã hoàn thành`), danh sách tất cả chủ đề trong chương (icon hoàn thành / đang học / chưa học), và mục `🏁 Checkpoint chương` ở cuối; kèm thẻ xanh **"Sau bài học"** (*"Làm 3 câu kiểm tra nhanh. Miu sẽ xếp lại phần bạn cần ôn vào lịch học."*).

- [ ] **Screen 05 — Kiểm tra nhanh (`MicroQuizPage.tsx` — `/courses/:id/quiz/:attemptId`):**
  - Tích hợp `useQuizStore.ts` + `quizService.ts`:
    - Khởi tạo/khôi phục từ `POST /api/quizzes/topics/:topicId/start` (nạp `savedAnswers` nếu user vừa quay lại từ bài học).
    - **Auto-save nháp:** gọi `PATCH /api/quizzes/attempts/:attemptId/answers` (debounce hoặc mỗi lần chọn/chuyển câu) để không mất bài khi bấm **"Về bài học"** hay reload trang.
  - **Thẻ câu hỏi chính:**
    - Header `KIỂM TRA NHANH`, chỉ báo `Câu 2/3`, thanh tiến độ xanh.
    - Hỗ trợ 3 loại câu hỏi: Trắc nghiệm `A/B/C/D` (như Screen 05), Đúng/Sai và Điền khuyết (nhập công thức + preview KaTeX live).
    - Chú thích *"Chọn một đáp án đúng. Bạn có thể xem lại trước khi nộp bài."*, nút **"Về bài học"** & **"Câu tiếp →"**.
  - **Cột phải:**
    - `QuestionNavigator.tsx`: Danh sách số câu (`1` đã trả lời xanh lá, `2` đang làm xanh dương, `3` chưa làm), dòng trạng thái `Đã trả lời 2/3 câu · Mục tiêu 80%`, nút **"Nộp bài"** (có modal xác nhận nếu còn câu chưa chọn).
    - **`HintBox.tsx` (Hộp vàng `💡 Gợi ý`):** Hiển thị `hintLaTeX` của câu hiện tại (tùy chọn nút bật/ẩn gợi ý) hỗ trợ tư duy mà không lộ đáp án.
  - **Màn hình kết quả sau khi nộp (`QuizResultView.tsx` — `POST /api/quizzes/attempts/:attemptId/submit`):**
    - Nếu **Đạt (`>= 80%`)**: chúc mừng hoàn thành chủ đề (`completed`), hiển thị giải thích từng câu + nút chuyển chủ đề kế tiếp (`nextAction.targetId`) hoặc sang **Chapter Checkpoint**.
    - Nếu **Chưa đạt (`< 80%`)**: hiển thị chi tiết câu sai + giải thích KaTeX, thông báo lịch ôn lại đã được tự động xếp (`autoRescheduledReview.scheduledDate`), nút **"Ôn lại bài học"** & **"Làm lại bài mới"** (`retake: true`).

### Giai đoạn 3 — Chapter Checkpoint, Final Checkpoint & Xem lại lịch sử
- [ ] **Chapter Checkpoint & Final Checkpoint (`CheckpointPage.tsx` — `/courses/:id/checkpoint/:checkpointId`):**
  - Khởi tạo từ `POST /api/checkpoints/:checkpointId/start` (tùy chọn bật/tắt câu hỏi của bài đã `skipped` ở Final Checkpoint).
  - **`CheckpointTimer.tsx`:** Đồng hồ đếm ngược theo `expiresAt` từ server; cảnh báo khi còn dưới 5 phút và **tự động nộp bài** (`autoSubmittedByTimer: true`) khi hết giờ.
  - **Màn hình đánh giá sau nộp (`POST /api/checkpoints/attempts/:attemptId/submit`):**
    - Giải thích chi tiết từng câu bằng KaTeX kèm **trích dẫn trang PDF gốc** (`CitationBadge`).
    - Với **Chapter Checkpoint**: liệt kê các chủ đề làm sai đã chuyển sang `needs_review` kèm link nhảy thẳng `/courses/:id/learn/:topicId` để ôn lại.
    - Với **Final Checkpoint**: hiển thị **`Readiness Score`** (điểm sẵn sàng đi thi), **`GapReportCard.tsx`** (biểu đồ lỗ hổng theo từng chương/chủ đề) và nút **"Tạo lộ trình ôn tập mới đến ngày thi"** (`POST /api/checkpoints/attempts/:attemptId/revision-roadmap`) kèm chọn bổ sung topic yếu (nếu còn ngày trước `examDateTime`).
- [ ] **Chế độ Xem lại bài làm (Review Mode):** Hỗ trợ mở từ lịch sử làm bài trên `/profile` (`GET /api/quizzes/attempts/:attemptId` & `GET /api/checkpoints/attempts/:attemptId`) để xem lại đáp án & giải thích KaTeX.

### Giai đoạn 4 — Hạng mục `[Optional]`
- [ ] **`TopicQAPanel.tsx`:** Khung hỏi đáp nhanh với AI theo ngữ cảnh chủ đề đang học ngay trong Screen 04 (`POST /api/roadmap/:courseId/topics/:topicId/ask`).
- [ ] **`DiagnosticPage.tsx` (`/courses/:id/diagnostic`):** Giao diện làm bài kiểm tra đầu vào & hiển thị phân loại `Vững / Còn hổng / Chưa biết` (khi bật chế độ Diagnostic).

---

## 3. Điểm phối hợp (Handoffs) & Quy ước Git
- **Bàn giao sớm nhất cho Người 3 (FE1):** Bộ `components/ui/*`, `Navbar.tsx`, `StatusPill`, `MathRenderer.tsx` ngay ở Mốc 1.
- **Phối hợp với Người 2 (AI/PDF):** Xác nhận mọi chuỗi LaTeX trong `workedExamples`, `hintLaTeX`, `promptLaTeX`, `explanationLaTeX` đều render đẹp không lỗi trên `MathRenderer.tsx`.
- **Phối hợp với Người 1 (BE):** Test kỹ luồng auto-save nháp `PATCH /quizzes/attempts/:attemptId/answers`, timer `expiresAt` của Checkpoint và luồng chuyển trạng thái `needs_review` / `completed`.
- **Nhánh Git đề xuất:** `fe2/ui-katex` → `fe2/learn-topic-04` → `fe2/micro-quiz-05` → `fe2/checkpoints-diagnostic` → merge vào `dev`.
