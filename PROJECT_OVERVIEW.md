# MiuLearn (StudyRoadmap) — Tài liệu Ý tưởng Tổng & Kế hoạch Triển khai Nhóm 4 Người

> **Tài liệu liên quan:**
> - Đặc tả nghiệp vụ & Workflow: [`WORKFLOW.md`](./WORKFLOW.md)
> - Hợp đồng API (58 Backend + 16 AI Services): [`StudyRoadmap_API_Design.xlsx`](./StudyRoadmap_API_Design.xlsx)
> - Phân công chi tiết từng thành viên:
>   - [Người 1 — Backend & Database Lead](./ROLE_1_BACKEND.md)
>   - [Người 2 — AI Services & Parse PDF Engineer](./ROLE_2_AI_PDF.md)
>   - [Người 3 — Frontend 1 (Core Setup, Wizard 00→02 & Roadmap 03)](./ROLE_3_FRONTEND_CORE.md)
>   - [Người 4 — Frontend 2 (UI Kit, KaTeX, Learning 04, Quiz 05 & Checkpoint)](./ROLE_4_FRONTEND_LEARN.md)

---

## 1. Bối cảnh & Ý tưởng sản phẩm

### 1.1. Bài toán (Problem Statement)
- Sinh viên học các môn **Toán cao cấp đại cương** (**Giải tích 1, Đại số, Giải tích 2**) thường chưa hiểu bài nhưng **không biết bắt đầu từ đâu, hổng kiến thức nền nào và xếp lịch ôn ra sao**.
- Cách xoay xở hiện tại (làm đề cũ, xem YouTube, hỏi AI giải từng bài lẻ) mất **2–3 giờ/lần** qua 5 bước thủ công (`làm đề → so đáp án → đoán phần yếu → tìm tài liệu → tự xếp lịch`), dễ ôn dàn trải và nhanh nản khi lỡ buổi học.
- Khảo sát cho thấy sinh viên có động lực học cao (**3,92/5**) nhưng kỹ năng tự quản lý học tập còn yếu (**3,34/5**).

### 1.2. Giải pháp cốt lõi — **MiuLearn**
Nền tảng web giúp sinh viên **xác định lỗ hổng và sinh lộ trình ôn thi cá nhân hóa trong 5 phút** (rút từ 5 bước xuống 2 bước), có khả năng **tự động thích ứng** khi người học làm sai bài kiểm tra, thay đổi lịch rảnh hoặc bỏ lỡ buổi học.

| Tiêu chí | Trước khi có MiuLearn | Với MiuLearn |
| :--- | :--- | :--- |
| Thời gian lập kế hoạch ôn | 2–3 giờ tự mò | ~5 phút (hoặc thử ngay với **Lộ trình mẫu**) |
| Xác định phần cần học | Đoán cảm tính | Tự đánh giá nhanh theo chương/chủ đề (hoặc Diagnostic AI) |
| Trải nghiệm học Toán | Đọc PDF dài, khó tra cứu | Tóm tắt AI (KaTeX) + Công thức nổi bật + **Ví dụ có lời giải** + **Trích dẫn trang gốc** |
| Kiểm tra & củng cố | Không biết đã chắc chưa | **Kiểm tra nhanh 3 câu** (kèm **Gợi ý**) đạt `>= 80%` mới qua bài + Chapter/Final Checkpoint |
| Khi lỡ buổi / chưa đạt | Phải tự xếp lại → mất động lực | **Tự động xếp lại lịch** (dời ngày mai, đẩy tuần, đổi lịch rảnh tuần/ngày) & kiểm tra hạn thi |

---

## 2. Kiến trúc hệ thống & Công nghệ

```mermaid
flowchart LR
    FE["Frontend Web<br/>React + Vite + TypeScript<br/>Tailwind + shadcn/ui + KaTeX + Zustand<br/>(Deploy: Vercel)"]
    BE["Backend API<br/>Node.js + Express.js<br/>JWT + Roadmap Scheduler + Multer<br/>(Deploy: Render)"]
    AI["AI Services<br/>Python + FastAPI + Pydantic<br/>Gemini Flash + SymPy + PyMuPDF<br/>(Deploy: Render / Railway)"]
    SB[("Supabase<br/>PostgreSQL + jsonb<br/>pgvector (shared & private)<br/>Object Storage")]

    FE <-->|"REST API (/api/*)<br/>JWT + Refresh Cookie"| BE
    BE <-->|"SQL / Storage"| SB
    BE <-->|"Internal REST (/ai/*)<br/>x-internal-api-key + Callback"| AI
    AI <-->|"pgvector Search / Upsert<br/>Download PDF/DOCX/Img/JSON"| SB
```

### Nguyên tắc kiến trúc quan trọng
1. **Tách biệt dữ liệu `scope: shared` và `scope: private`:**
   - 3 môn mẫu (**Giải tích 1, Đại số, Giải tích 2**) được parse 1 lần từ PDF chuẩn sang `Markdown + LaTeX` + vector `scope: shared` + JSON `Base Syllabus Tree` đã duyệt trước. User chọn môn là có lộ trình ngay, không chờ AI đọc lại PDF.
   - Tài liệu cá nhân user tải lên (`PDF`, `DOCX`, ảnh slide/đề cương, hoặc `JSON`) luôn gắn `scope: private` + `user_id` + `course_id`, cô lập tuyệt đối theo từng user.
2. **Kiểm soát chất lượng đầu ra AI:**
   - Ép **Gemini Flash Structured JSON Schema** (`Pydantic` validate + retry `tenacity` + fallback chống rate limit `429`).
   - Tiền xử lý & lưu cache (`Pre-processing & Caching`) cho tóm tắt bài học và bộ câu hỏi môn mẫu; gắn nhãn **`AI-generated`** rõ ràng trên UI.
3. **Thuật toán xếp lịch xác định (Deterministic Scheduler trên Backend):**
   - Việc gán `scheduled_date`, bảo toàn thứ tự tiên quyết (`prerequisites`), kiểm tra thiếu thời gian trước `examDateTime` và xử lý quá hạn chạy bằng code thuật toán thuần trên Express Backend (nhanh, chính xác, không tốn token AI).

---

## 3. Luồng màn hình chính (Screen 00 → 05) & Vòng đời Topic

| Màn hình / Route | Chức năng chính | Người phụ trách FE |
| :--- | :--- | :---: |
| **Screen 00** (`/`) | Trang mục lục luồng học + nút **"Bắt đầu học thử"** (`POST /api/courses/demo`) | FE 1 |
| **Auth & Onboarding** (`/login`, `/register`, `/onboarding`) | Đăng nhập/đăng ký (bcrypt + JWT), khảo sát 3 bước đầu vào | FE 1 |
| **Screen 01** (`/courses/new` - bước 1) | Chọn môn (`Giải tích 1`, `Đại số`, `Giải tích 2`), **ngày giờ thi**, thời lượng **`30 / 45 / 60 / 90 phút/ngày`**, *"Thử với lộ trình mẫu"* | FE 1 |
| **Screen 02** (`/courses/new` - bước 2) | Kéo thả tài liệu **`PDF, DOCX, ảnh hoặc JSON`**, tick tự đánh giá kiến thức đã học theo **chương/chủ đề** → bấm **"Tạo lộ trình →"** | FE 1 |
| **Screen 03** (`/courses/:id/roadmap` & Dashboard) | Hero banner tiến độ (`%`, `5/12 chủ đề · Còn X giờ Y phút`), accordion chương/chủ đề + *"Học tiếp →"*, widget **Tuần này**, **Hôm nay**, **Lịch thi**, nút **Cá nhân hóa**, Modal xử lý quá hạn | FE 1 |
| **Quản lý lịch & Hồ sơ** (`/schedule`, `/library`, `/profile`) | Weekly Template / Daily Override (phút), thư viện môn mẫu, thống kê & lịch sử làm bài | FE 1 |
| **Screen 04** (`/courses/:id/learn/:topicId`) | Mã chủ đề (`CHỦ ĐỀ 2.2`), nhãn `AI-generated`, **Kiến thức chính**, **Khung công thức KaTeX**, **💡 Ví dụ minh họa** (lời giải từng bước), trích dẫn trang gốc, **Sidebar chương** | FE 2 |
| **Screen 05** (`/courses/:id/quiz/:attemptId`) | **Kiểm tra nhanh 3 câu** (KaTeX), danh sách câu hỏi, auto-save nháp khi quay *"Về bài học"*, hộp vàng **💡 Gợi ý**, chấm điểm (`>= 80%` → `completed`, `< 80%` → tự xếp lịch ôn lại) | FE 2 |
| **Checkpoints & Diagnostic** (`/courses/:id/checkpoint/:checkpointId`, `/diagnostic`) | Chapter Checkpoint (10–20 câu + timer), Final Checkpoint (giả lập thi thật + `Readiness Score` + báo cáo lỗ hổng + tạo lộ trình ôn mới), Diagnostic (tùy chọn) | FE 2 |

### Vòng đời trạng thái của Topic (State Machine)
- **5 trạng thái chính:** `pending` → `in_progress` → `completed` | `needs_review` | `skipped`
- **Cờ phụ độc lập:**
  - `overdue = true` khi `scheduled_date < today` và `status IN (pending, in_progress, needs_review)`
  - `is_exam_focus = true` (gắn bởi AI Merger từ đề cương/đề thi cũ)
  - `reschedule_count` (đếm số lần dời lịch)

---

## 4. Cấu trúc thư mục Monorepo

```text
MiuLearn/
├── .gitignore
├── README.md
├── DEPLOY_BACKEND_RENDER.md
├── DEPLOY_FRONTEND_VERCEL.md
├── docs/                             # WORKFLOW.md, StudyRoadmap_API_Design.xlsx, schema-examples/
├── tailieu/                          # [Người 2 - AI & PDF] 21 PDF gốc (daiso/ Ch.1-5, giaitich/ Ch.1-3)
├── supabase/                         # [Người 1 - BE] migrations/ (SQL + pgvector) & seed/
├── backend/                          # [Người 1 - BE] Express.js REST API (58 endpoints)
│   └── src/
│       ├── server.js, swagger.json
│       ├── libs/                     # supabase.js, aiClient.js, queue.js
│       ├── middlewares/              # auth, owner, internalAuth, upload, validateBody
│       ├── models/                   # Zod schemas & DB access
│       ├── routes/                   # 13 router files khớp sheet Backend API
│       ├── controllers/              # 13 controller files
│       ├── services/                 # authService, roadmapScheduler, overdueService, demoService, mailService
│       └── utils/                    # dateUtils, errorHandler
├── ai-service/                       # [Người 2 - AI & PDF] FastAPI + Python (16 endpoints)
│   ├── data/                         # raw_pdfs/, parsed_json/, scripts/ (parse & seed)
│   └── app/
│       ├── main.py, config.py
│       ├── schemas/                  # Pydantic Structured JSON schemas
│       ├── routers/                  # 7 router files khớp sheet AI Services API
│       ├── services/                 # llm_client, pdf_parser, chunker_embedder, rag_retriever, syllabus_merger, content_gen, math_grader
│       └── prompts/
└── frontend/                         # [Người 3 - FE1 & Người 4 - FE2] React + Vite + TS + Tailwind
    ├── public/mascots/
    └── src/
        ├── App.tsx, main.tsx, index.css
        ├── lib/                      # axios.ts (auto-refresh JWT), utils.ts
        ├── types/                    # auth, course, roadmap, learn, assessment
        ├── services/                 # auth, course, roadmap [FE1] | learn, quiz [FE2]
        ├── stores/                   # useAuthStore, useCourseStore [FE1] | useQuizStore [FE2]
        ├── components/
        │   ├── ui/, common/          # [FE2] shadcn/ui, Navbar, MathRenderer (KaTeX)
        │   ├── setup/, roadmap/      # [FE1] Screen 00-03, Schedule, OverdueModal
        │   └── learn/, assessment/   # [FE2] Screen 04-05, Checkpoint, Diagnostic
        └── pages/                    # Tách file page riêng biệt theo owner
```

---

## 5. Phân công đội nhóm 4 người

| Thành viên | Vai trò | Phạm vi sở hữu | Chi tiết công việc |
| :--- | :--- | :--- | :--- |
| **Người 1** | **Backend & Database Lead** *(1 BE duy nhất)* | `backend/`, `supabase/` | Xem [`ROLE_1_BACKEND.md`](./ROLE_1_BACKEND.md) |
| **Người 2** | **AI Services & Parse PDF Engineer** *(1 người parse PDF)* | `tailieu/`, `ai-service/`, `docs/schema-examples/` | Xem [`ROLE_2_AI_PDF.md`](./ROLE_2_AI_PDF.md) |
| **Người 3** | **Frontend 1 — Core Setup & Roadmap** | `frontend/` (Auth, Onboarding, Screen 00–03, Schedule, Overdue, Library, Profile) | Xem [`ROLE_3_FRONTEND_CORE.md`](./ROLE_3_FRONTEND_CORE.md) |
| **Người 4** | **Frontend 2 — UI Kit, KaTeX, Learning & Assessment** | `frontend/` (UI Kit, KaTeX, Screen 04–05, Checkpoints, Diagnostic) | Xem [`ROLE_4_FRONTEND_LEARN.md`](./ROLE_4_FRONTEND_LEARN.md) |

---

## 6. Lộ trình phối hợp 3 Mốc & Phạm vi MVP

### Mốc 1 — Khởi tạo & Chốt dữ liệu mẫu (Song song không chờ nhau)
- **Người 2 (AI/PDF):** Parse trước môn **Giải tích 1** (`3 chương · 12 chủ đề`) ra `docs/schema-examples/giai-tich-1.sample.json` (đủ syllabus, tóm tắt, ví dụ có lời giải, 3 câu quiz kèm gợi ý).
- **Người 1 (BE):** Chạy SQL migration Supabase, dựng Auth + Library + `POST /api/courses/demo` dùng JSON mẫu.
- **Người 4 (FE2):** Dựng xong `components/ui`, `Navbar`, `MathRenderer` (KaTeX) và merge vào `dev` sớm nhất.
- **Người 3 (FE1):** Dựng khung router, `axios.ts`, các trang Auth + Screen `00 → 02` chạy bằng mock JSON.

### Mốc 2 — Thông luồng Core MVP End-to-End (Screen 00 → 05)
- **Luồng demo bắt buộc chạy mượt:** `Chọn môn & ngày thi / Học thử → Upload hoặc Tick phần đã học → Tạo lộ trình (Screen 03) → Học 1 chủ đề có KaTeX & Ví dụ (Screen 04) → Kiểm tra nhanh 3 câu có Gợi ý (Screen 05) → Đạt (>=80%) qua bài / Chưa đạt tự xếp lịch ôn → Lỡ buổi dời sang ngày mai`.
- **Người 2 (AI/PDF):** Parse xong nốt **Đại số** & **Giải tích 2** + hoàn thiện API `/documents/ingest`, `/syllabus/merge`, `/content/topic-summary`, `/assessments/micro-quiz/generate`.

### Mốc 3 — Nâng cao, Checkpoint & Deploy Production
- Hoàn thiện **Chapter Checkpoint & Final Checkpoint** (Timer, Readiness Score, tạo lộ trình ôn mới), **AI Merger** với file upload (`PDF/DOCX/ảnh/JSON`), **Schedule** (Weekly/Daily Override), **Overdue Modal** đủ 3 hướng.
- Deploy **Vercel** (`frontend`), **Render** (`backend` + `ai-service`), **Supabase** (DB/Storage).
- **Hạng mục `[Optional]` (làm sau khi Mốc 3 ổn định):** Google OAuth, Cronjob email nhắc học & cảnh báo cuối ngày, khung chat AI Q&A trong bài học, Diagnostic đầu vào bằng AI, dựng cây kiến thức từ tài liệu môn mới hoàn toàn (`private_only`).

---

## 7. Quy ước Git & Chống xung đột (Merge Conflict)
1. **Nhánh chuẩn:** `main` (production) ← `dev` (tích hợp) ← nhánh feature cá nhân (`be/*`, `ai/*`, `fe1/*`, `fe2/*`).
2. **Chống conflict Backend vs AI:** Mọi request/response giữa Express và FastAPI tuân thủ đúng 2 sheet trong [`StudyRoadmap_API_Design.xlsx`](./StudyRoadmap_API_Design.xlsx); thay đổi field bắt buộc nhắn nhóm cập nhật sheet trước.
3. **Chống conflict giữa FE1 và FE2:**
   - `App.tsx` khai báo sẵn toàn bộ routes ngay từ Mốc 1; sau đó chỉ **Người 3 (FE1)** sửa `App.tsx`.
   - `components/ui/*` và `components/common/*` do **Người 4 (FE2)** quản lý.
   - Tách rạch ròi `services/`, `stores/`, `components/` và `pages/` theo đúng bảng sở hữu ở từng file `ROLE_*.md`.
