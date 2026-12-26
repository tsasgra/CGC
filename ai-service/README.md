# MiuLearn (StudyRoadmap) — AI Services & PDF Pipeline (`ai-service/`)

Dịch vụ Python + FastAPI chịu trách nhiệm toàn bộ pipeline **Parse PDF/DOCX/Ảnh/JSON**, **Hybrid RAG (`pgvector` shared + private cô lập tuyệt đối)**, **AI Syllabus Merger**, **Tổng hợp bài học KaTeX**, **Sinh Micro-quiz / Checkpoint / Diagnostic**, và **Chấm điểm toán học bằng SymPy + Gemini**.

---

## 1. Kiến trúc & Danh sách 16 Endpoints (`StudyRoadmap_API_Design.xlsx`)

Tất cả endpoint (trừ `GET /ai/rag/health` và `GET /`) đều yêu cầu header `x-internal-api-key` khớp với Backend (`INTERNAL_API_KEY`).

| Nhóm | Method & Path | Mô tả |
| :--- | :--- | :--- |
| **Seed** | `POST /ai/seed/ingest-base-course` | Trích xuất PDF môn mẫu → chunk theo trang → embed 768d → upsert `scope='shared'` + dựng `Base Syllabus Tree` |
| **Documents** | `POST /ai/documents/classify-role` | Tự động phân loại tài liệu (`supplementary` \| `exam_outline` \| `syllabus_json`) |
| **Documents** | `POST /ai/documents/ingest` | Background pipeline xử lý `PDF / DOCX / Ảnh OCR / JSON` → `pgvector (scope='private')` → POST `callbackUrl` về Backend |
| **Documents** | `DELETE /ai/documents/vectors` | Xóa vector `scope='private'` theo `(userId, courseId[, documentId])` (tuyệt đối không chạm `scope='shared'`) |
| **Syllabus** | `POST /ai/syllabus/merge` | **AI Merger**: gộp `sourceRefs` cho kiến thức trùng, thêm topic mới, gắn `isExamFocus` & `suggestedHiddenTopicIds` |
| **Syllabus** | `POST /ai/syllabus/build-from-scratch` | `[Optional]` Tự dựng cây kiến thức mới hoàn toàn từ tài liệu cá nhân (`private_only`) |
| **Diagnostic** | `POST /ai/diagnostic/parse-prior-knowledge` | Phân tích đoạn chat tự do thành danh sách `suggestedTopicIds` |
| **Diagnostic** | `POST /ai/diagnostic/generate` | Sinh câu hỏi kiểm tra chẩn đoán ngắn cho các topic user tick |
| **Diagnostic** | `POST /ai/diagnostic/evaluate` | Chấm bài Diagnostic & phân loại `strong` \| `has_gap` \| `unknown` |
| **Content** | `POST /ai/content/topic-summary` | Hybrid RAG tổng hợp Kiến thức chính, `keyFormulasLaTeX`, `workedExamples`, `commonMistakesLaTeX`, `citations` (Screen 04) |
| **Content** | `POST /ai/content/topic-qa` | `[Optional]` Hỏi đáp nhanh RAG theo ngữ cảnh bài học, chặn câu hỏi ngoài phạm vi (`isOffTopic`) |
| **Assessments** | `POST /ai/assessments/micro-quiz/generate` | Sinh 3–5 câu (mặc định 3) theo `goalLevel`, bắt buộc có `hintLaTeX`, loại trừ `excludeQuestionHashes` (Screen 05) |
| **Assessments** | `POST /ai/assessments/checkpoint/generate` | Sinh đề Chapter Checkpoint (10–20 câu) & Final Checkpoint (theo tỷ trọng, tắt `hintLaTeX`, ưu tiên `isExamFocus`) |
| **Assessments** | `POST /ai/assessments/grade` | Chấm MCQ/Đúng-Sai xác định + **SymPy** (fallback Gemini) cho điền khuyết toán học + `readinessScore` & `gapReportByChapter` |
| **RAG** | `POST /ai/rag/search` | Vector search `pgvector` với bộ lọc bảo mật `(scope='shared' AND base_course_id) OR (scope='private' AND user_id AND course_id)` |
| **RAG** | `GET /ai/rag/health` | Kiểm tra tình trạng `geminiReady`, `vectorDbReady`, `workerQueueDepth` |

---

## 2. Chạy Local

```bash
cd ai-service
python -m venv .venv
# Windows:
.venv\Scripts\activate
# Linux/macOS:
# source .venv/bin/activate

pip install -r requirements.txt
cp .env.example .env
# Điền GEMINI_API_KEY (hoặc GEMINI_API_KEYS), SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, INTERNAL_API_KEY

uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

Mở Swagger UI: `http://localhost:8000/docs`

---

## 3. Pipeline Parse PDF & Seed Dữ liệu mẫu

```bash
# 1. Parse toàn bộ 24 file PDF gốc trong ../tailieu/ ra Markdown + JSON theo từng trang
python data/scripts/parse_pdf_to_md.py

# 2. Kiểm định 3 file JSON chuẩn hóa trong ../docs/schema-examples/ (Schema, KaTeX, DAG, Quiz, Citations)
python data/scripts/validate_samples.py

# 3. Seed vector scope='shared' (768-dim) lên Supabase pgvector (thêm --dry-run để chạy thử cục bộ)
python data/scripts/seed_base_course.py --dry-run
python data/scripts/seed_base_course.py
```

---

## 4. Chạy bộ kiểm thử tự động

```bash
pytest -v
```

---

## 5. Deploy lên Render / Railway (Docker)

- **Root Directory:** `ai-service`
- **Runtime:** `Docker` (dùng sẵn `ai-service/Dockerfile`)
- **Health Check Path:** `/ai/rag/health`
- **Biến môi trường bắt buộc trên Production:**
  - `APP_ENV=production`
  - `ALLOW_OFFLINE_FALLBACK=false`
  - `INTERNAL_API_KEY=<khớp 100% với Backend>`
  - `GEMINI_API_KEYS=<key1,key2,...>` (hỗ trợ xoay vòng key tránh 429)
  - `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` (và/hoặc `DATABASE_URL`)
