# Vai trò 2: AI Services & Parse dữ liệu PDF Engineer (Người 2 — 1 người phụ trách Parse PDF & AI)

> **Tài liệu gốc:** [`PROJECT_OVERVIEW.md`](./PROJECT_OVERVIEW.md) · [`WORKFLOW.md`](./WORKFLOW.md) · [`StudyRoadmap_API_Design.xlsx`](./StudyRoadmap_API_Design.xlsx) (Sheet **`AI Services API`**)

---

## 1. Phạm vi sở hữu & Quyền kiểm soát
- **Thư mục sở hữu hoàn toàn:**
  - `tailieu/` (Nguồn 21 file PDF gốc đã có sẵn cho `daiso` và `giaitich` để làm đầu vào parse)
  - `ai-service/` (Python + FastAPI + Data/PDF Pipeline)
  - `docs/schema-examples/` (Các file JSON mẫu chuẩn hóa từ PDF + phần tự bổ sung để BE seed & FE mock)
- **Không sửa trực tiếp:** `backend/` và `frontend/`.
- **Công nghệ & Packages chính:**
  - `fastapi`, `uvicorn`, `pydantic`, `httpx`, `tenacity`
  - `google-genai` (Gemini Flash API + Structured JSON Schema + Embeddings) + fallback provider (vd `groq` hoặc key rotation để tránh lỗi `429` khi demo)
  - Parse tài liệu: `pymupdf` (`fitz`) / `marker-pdf` (PDF giữ LaTeX), `python-docx` (DOCX), `pillow` + Gemini Vision (OCR ảnh chụp slide/đề thi)
  - Vector DB & Toán học: `pgvector`, `psycopg` / `supabase`, `sympy` (kiểm tra tương đương biểu thức toán)

---

## 2. Nhiệm vụ Ưu tiên Số 1 — Parse dữ liệu từ `tailieu/` & Tự bổ sung phần kiến thức còn thiếu

Đây là đầu vào mở khóa cho **cả Backend lẫn 2 bạn Frontend** ngay từ Mốc 1. Hiện dự án đã có sẵn **21 file PDF** trong thư mục [`tailieu/`](./tailieu/):

### 2.1. Kiểm kê tài liệu hiện có trong `tailieu/` & Các phần cần tự bổ sung

| Môn học | Chương & File PDF hiện có trong `tailieu/` | Phần còn thiếu → **Người 2 tự nghĩ / dùng AI bổ sung** |
| :--- | :--- | :--- |
| **Giải tích 1** (`tailieu/giaitich/`) | - **`chuong1/`**: `Giải đề cương chương 1.pdf`, `GT1 - Chương 1 - Bài tập phân dạng.pdf`<br>- **`chuong2/`**: 4 file `Lý thuyết + Bài tập minh họa` (`2.1`→`2.4`), 2 file `Giải đề cương`, `GT1 - Chương 2 - Bài tập phân dạng.pdf`<br>- **`chuong3/`**: `Giải tích 1 - Chương 3 - Giải đề cương.pdf` | - **Chương 1:** Thiếu file Lý thuyết riêng & câu hỏi Micro-quiz/Checkpoint → tự tổng hợp lý thuyết + công thức + ví dụ + quiz từ đề cương & bài tập phân dạng.<br>- **Chương 2:** Lý thuyết & ví dụ rất đầy đủ (`2.1`→`2.4`), bổ sung thêm bộ Micro-quiz (`hintLaTeX`) & Checkpoint.<br>- **Chương 3:** Chỉ có Giải đề cương → tự tách chủ đề, tự biên soạn lý thuyết, công thức, ví dụ minh họa & bộ câu hỏi kiểm tra. |
| **Đại số** (`tailieu/daiso/`) | - **`chuong1/`**: `Đại số - Chương 1 - Bài tập phân dạng.pdf`<br>- **`chuong2/`**: `Đại số - Chương 2 - Bài tập phân dạng.pdf`<br>- **`chuong3/`**: `Chương 3_ KHÔNG GIAN VÉC TƠ.pdf`<br>- **`chuong4/`**: Lý thuyết + Giải đề cương (Phần 1, 2) + Bài kiểm tra ngắn<br>- **`chuong5/`**: Lý thuyết + Bài kiểm tra ngắn + Giải đề cương + Bài tập chia dạng | - **Chương 1 & 2:** Chỉ có Bài tập phân dạng → tự biên soạn Lý thuyết, Công thức trọng tâm, Ví dụ lời giải & bộ Micro-quiz/Checkpoint.<br>- **Chương 3:** Bổ sung thêm Ví dụ minh họa (nếu thiếu) & bộ Micro-quiz/Checkpoint.<br>- **Chương 4 & 5:** Đủ Lý thuyết + Giải đề cương + Kiểm tra ngắn → ưu tiên trích xuất trực tiếp từ PDF, chuẩn hóa thêm `hintLaTeX`. |
| **Giải tích 2** *(chưa có PDF)* | Chưa có thư mục trong `tailieu/` | Nếu nhóm giữ đủ 3 thẻ môn trên Screen 01 → **tự thiết kế giáo trình chuẩn Toán đại cương (HUST)** gồm `Base Syllabus Tree`, lý thuyết, công thức, ví dụ có lời giải và bộ câu hỏi mẫu bằng AI + tự kiểm duyệt đáp án. |

### 2.2. Quy tắc Parse PDF & Bù đắp kiến thức thiếu (Hybrid Extract + Self-Synthesis)
- **Ưu tiên 1 — Có trong PDF (`tailieu/`):** Trích xuất trực tiếp nội dung từ PDF gốc, giữ nguyên công thức `Markdown + LaTeX` tương thích KaTeX (`$...$` inline, `$$...$$` block) và gắn đúng tên file + `page_number` (`sourceType: "pdf"`).
- **Ưu tiên 2 — Thiếu phần nào → Tự nghĩ / dùng AI viết bổ sung đầy đủ:**
  - **Không để trống bất kỳ chủ đề nào:** Nếu chương/chủ đề trong `tailieu/` chỉ có đề bài hoặc thiếu hẳn lý thuyết, ví dụ, gợi ý hay bài kiểm tra ngắn, Người 2 **chủ động tự soạn (hoặc prompt Gemini Flash theo chuẩn Toán đại cương HUST)** để điền đầy đủ: `summaryMarkdownLaTeX`, `keyFormulasLaTeX`, `workedExamples` (tối thiểu 1–2 ví dụ có lời giải từng bước/chủ đề), và ngân hàng câu hỏi kèm `hintLaTeX` (tối thiểu 3–5 câu Micro-quiz/chủ đề, 10–20 câu Checkpoint/chương).
  - **Minh bạch nguồn trích dẫn:**
    - Nội dung từ PDF gốc: `sourceType: "pdf"`, `sourceLabel: "Đại số · Chương 4 - Lý thuyết, trang 5"`.
    - Nội dung tự nghĩ / AI bổ sung: `sourceType: "ai_supplemented"`, `sourceLabel: "Kiến thức bổ sung chuẩn chương trình (AI-generated)"`, `pageNumber: null`.
  - **Rà soát chất lượng toán học:** Tự kiểm tra lại công thức LaTeX & đáp án (đặc biệt phần tự bổ sung) trước khi đóng gói JSON.

### 2.3. Checklist thực thi Parse & Seed
- [ ] **Viết script `ai-service/data/scripts/parse_pdf_to_md.py`:** đọc toàn bộ 21 PDF trong `tailieu/giaitich/` và `tailieu/daiso/`, tách `Markdown + LaTeX` giữ số trang.
- [ ] **Hoàn thiện dữ liệu thiếu bằng pipeline tự bổ sung:** chạy bước enrich cho các chương thiếu lý thuyết / ví dụ / quiz (`Giải tích 1` Ch.1 & Ch.3; `Đại số` Ch.1, Ch.2, Ch.3; và `Giải tích 2`).
- [ ] **Viết script `ai-service/data/scripts/seed_base_course.py`:** chia chunk theo trang/chủ đề → gọi Gemini Embedding → upsert vào bảng `document_chunks` trên Supabase với **`scope = 'shared'`** và `base_course_id`.
- [ ] **Xuất & bàn giao bộ JSON chuẩn** vào `docs/schema-examples/` (`giai-tich-1.sample.json` làm trước ở Mốc 1, sau đó `dai-so.sample.json` & `giai-tich-2.sample.json`) theo đúng cấu trúc:
  ```json
  {
    "code": "GT1",
    "title": "Giải tích 1",
    "symbol": "∫",
    "accentColor": "#2563EB",
    "chapters": [
      {
        "code": "1",
        "title": "Chương 1. Hàm số và giới hạn",
        "order": 1,
        "topics": [
          {
            "code": "1.1",
            "title": "Định nghĩa và tính chất giới hạn hàm số",
            "estimatedMinutes": 35,
            "prerequisites": [],
            "sourcePages": [4, 5, 6],
            "summaryMarkdownLaTeX": "...",
            "keyFormulasLaTeX": ["\\lim_{x \\to 0} \\frac{\\sin x}{x} = 1"],
            "workedExamples": [
              {
                "problemLaTeX": "Tính $y'$ của $y = x^2 \\sin x$.",
                "stepsLaTeX": ["Đặt $u = x^2$, $v = \\sin x$...", "Áp dụng $(uv)' = u'v + uv'$..."],
                "finalAnswerLaTeX": "$y' = 2x \\sin x + x^2 \\cos x$"
              }
            ],
            "citations": [
              {
                "sourceType": "pdf",
                "sourceLabel": "Giải tích 1 · Lý thuyết 2.1, trang 6",
                "fileName": "Lý thuyết + Bài tập minh họa - 2.1 Tích phân bất định.pdf",
                "pageNumber": 6,
                "scope": "shared",
                "excerpt": "..."
              }
            ],
            "sampleMicroQuiz": [
              {
                "type": "mcq",
                "promptLaTeX": "Với $y = x \\cos x$, biểu thức nào là $y'$?",
                "optionsLaTeX": ["$-\\sin x$", "$x \\sin x$", "$\\cos x - x \\sin x$", "$\\cos x + x \\sin x$"],
                "hintLaTeX": "Hãy tách biểu thức thành hai thừa số. Khi lấy đạo hàm của $\\cos x$, nhớ kiểm tra dấu.",
                "correctAnswerLaTeX": "$\\cos x - x \\sin x$",
                "explanationLaTeX": "..."
              }
            ]
          }
        ]
      }
    ]
  }
  ```

---

## 3. Xây dựng FastAPI `ai-service` (16 Endpoints theo Sheet `AI Services API`)

### Giai đoạn 1 — Khung FastAPI, LLM Client & Seed/RAG nền tảng
- [ ] Dựng `app/main.py` với middleware kiểm tra `x-internal-api-key` (`InternalAuth`) và `GET /ai/rag/health`.
- [ ] Viết `app/services/llm_client.py`: ép Gemini Flash **Structured JSON Schema** (từ Pydantic model), retry bằng `tenacity` khi lỗi parse/timeout, có fallback key/model khi dính rate limit `429`.
- [ ] **`POST /ai/seed/ingest-base-course`**: bọc pipeline seed thành endpoint chuẩn cho Dev chạy lại khi thêm môn mới.
- [ ] **`POST /ai/rag/search`**: truy vấn vector trên `pgvector` với **bộ lọc bảo mật bắt buộc**:
  ```sql
  WHERE (scope = 'shared' AND base_course_id = :base_course_id)
     OR (scope = 'private' AND user_id = :user_id AND course_id = :course_id)
  ```
  *(Tuyệt đối không để rò rỉ chunks `private` giữa các user khác nhau.)*

### Giai đoạn 2 — Content & Assessment AI (Phục vụ Screen 04 & 05)
- [ ] **`POST /ai/content/topic-summary`**: Hybrid RAG (`shared` + `private`) tổng hợp **Kiến thức chính**, **`keyFormulasLaTeX`**, **`workedExamples`** (ví dụ có lời giải từng bước), `commonMistakesLaTeX`, `citations` (có `sourceLabel`, `pageNumber`), gắn `aiGenerated: true`.
- [ ] **`POST /ai/assessments/micro-quiz/generate`**: Sinh mặc định **`3` câu** (`3–5` câu, trộn MCQ/Đúng-Sai/Điền khuyết), calibrate độ sâu theo `goalLevel` (`pass | good | excellent`), bắt buộc có **`hintLaTeX`** (gợi ý không lộ đáp án) và loại trừ `excludeQuestionHashes` khi user làm lại.
- [ ] **`POST /ai/assessments/checkpoint/generate`**: Sinh **Chapter Checkpoint (`10–20` câu)** & **Final Checkpoint** (phân bổ theo tỷ trọng chương, ưu tiên `isExamFocus`, hỗ trợ `includeSkippedTopics`, tắt `hintLaTeX` ở chế độ thi thật), mỗi câu gắn chặt `topicId` + `sourceCitation`.
- [ ] **`POST /ai/assessments/grade`**: Chấm MCQ/Đúng-Sai xác định + dùng **SymPy** (fallback Gemini) chấm tương đương đại số cho câu điền khuyết công thức (vd `x^2 + 1` ≡ `1 + x^2`); sinh giải thích LaTeX kèm trang PDF gốc + tính `readinessScore` & `gapReportByChapter` cho Final Checkpoint.

### Giai đoạn 3 — Upload tài liệu cá nhân & AI Merger (Phục vụ Screen 02)
- [ ] **`POST /ai/documents/classify-role`**: Phân loại tự động file upload (`supplementary` | `exam_outline` | `syllabus_json`).
- [ ] **`POST /ai/documents/ingest`**: Background task xử lý 4 định dạng từ Screen 02:
  - **`JSON`**: validate Pydantic schema → trích text & embed trực tiếp không cần OCR.
  - **`PDF` / `DOCX` / `Ảnh`**: extract/OCR giữ công thức LaTeX → chunk theo trang/slide → lưu `pgvector` với `scope = 'private'`, `user_id`, `course_id` → gọi `POST callbackUrl` về Backend.
- [ ] **`DELETE /ai/documents/vectors`**: Xóa vector `scope = 'private'` theo `userId` + `courseId` (hoặc `documentId`).
- [ ] **`POST /ai/syllabus/merge`** (**AI Merger**):
  1. Trùng kiến thức → gộp thêm `sourceRefs` (`fileName`, `page/slide`) vào đúng topic sẵn.
  2. Kiến thức mới → tạo topic mới, chèn đúng chương, ước tính phút & `prerequisites`.
  3. File `exam_outline` → gắn `isExamFocus = true` & đề xuất `suggestedHiddenTopicIds` ngoài phạm vi thi.
- [ ] Deploy `ai-service` bằng `Dockerfile` lên **Render / Railway**.

### Giai đoạn 4 — Hạng mục `[Optional]`
- [ ] `POST /ai/syllabus/build-from-scratch` (dựng cây kiến thức hoàn toàn từ tài liệu riêng môn mới).
- [ ] `POST /ai/diagnostic/parse-prior-knowledge`, `POST /ai/diagnostic/generate`, `POST /ai/diagnostic/evaluate`.
- [ ] `POST /ai/content/topic-qa` (hỏi đáp nhanh theo ngữ cảnh topic đang học, chặn câu hỏi ngoài phạm vi bằng `isOffTopic`).

---

## 4. Điểm phối hợp (Handoffs) & Quy ước Git
- **Bàn giao sớm nhất (Mốc 1):** File `docs/schema-examples/giai-tich-1.sample.json` gửi ngay cho **Người 1 (BE)** để seed DB và **Người 3, 4 (FE)** để render UI + kiểm tra công thức KaTeX.
- **Kiểm tra chéo với Người 4 (FE2):** Chạy test bộ LaTeX xuất ra trên `MathRenderer.tsx` (KaTeX) để đảm bảo không có lỗi cú pháp (`ParseError`) hay mất ký hiệu toán (`\int`, `\sum`, `\partial`, `\frac`).
- **Nhánh Git đề xuất:** `ai/pdf-seed-pipeline` → `ai/content-assessments` → `ai/documents-merger` → merge vào `dev`.
