# MiuLearn (StudyRoadmap)

> One-sentence pitch: Lộ trình ôn thi động cho sinh viên đại học: nhập môn hoặc tải trực tiếp PDF đề cương -> AI bóc tách chương/mục & chia lịch theo ngày thi -> học lý thuyết chuẩn LaTeX/KaTeX + ghi nhớ nhanh -> 1 chạm "Bỏ lỡ / Bù bài" tự cân bằng lại lịch sang ngày ít tải nhất, kết hợp phòng Ôn tập (Quiz nhanh, Đề mẫu, Trắc nghiệm & Tự luận AI).

## Team

| Name | Role |
| ---- | ---- |
| Trần Trí Kiên | Frontend |
| Nguyễn Thanh Tú | Frontend |
| Nguyễn Anh Tuấn | Backend |
| Trần Trung Hiếu | AI |
| Phạm Khánh Ly | Slide |

## Problem

- **Task:** Lập kế hoạch và duy trì kỷ luật ôn thi cuối kỳ cho các môn đại học có nhiều chương kiến thức nặng (như Đại số tuyến tính, Giải tích, Cấu trúc dữ liệu).
- **Target user:** Sinh viên đại học ôn thi nước rút trong 5–14 ngày trước kỳ thi.
- **Why it hurts:** Sinh viên thường chia lịch cảm tính (học tràn lan chương đã biết, thiếu thời gian cho chương hổng), và chỉ cần bỏ lỡ 1–2 buổi học là toàn bộ lịch ôn bị đổ vỡ, gây nản chí và bỏ cuộc.

## Solution

- **Core feature:**
  1. Đánh giá nhanh mức độ hiểu theo từng chương (`Chưa biết`, `Đã quên`, `Mơ hồ`, `Vững`) để tự động phân bổ thời lượng ôn phù hợp và chừa ngày cuối để tổng ôn.
  2. Học trực tiếp lý thuyết cốt lõi + làm quiz trắc nghiệm kiểm tra mức độ nhớ ngay trên từng nhiệm vụ.
  3. **1 chạm "Bỏ lỡ / Bù bài"**: tự động đẩy bài chưa học sang ngày tương lai ít tải nhất và gắn nhãn `Bù bài`, giúp lộ trình không bị vỡ.
  4. Hỗ trợ sẵn dữ liệu môn mẫu (Đại số tuyến tính) và tính năng **Import đề cương bằng AI** (Gemini 2.5 Flash) có bước người dùng duyệt/chỉnh sửa trước khi tạo lịch.
- **Before vs After:**
  - *Before:* Tự kẻ bảng Excel/Notion thủ công, vỡ kế hoạch khi lỡ 1 buổi, tốn hàng giờ sắp xếp lại hoặc bỏ ngang.
  - *After:* Thiết lập lịch cá nhân hóa trong dưới 60 giây, có bài học + quiz gọn nhẹ mỗi ngày, lỡ buổi chỉ cần 1 chạm để tự cân bằng lại toàn bộ lịch.

## How to Run

### Prerequisites
- Node.js >= 20
- npm >= 10

### Setup
1. Cài đặt thư viện:
   ```bash
   npm install
   ```
2. Sao chép file biến môi trường mẫu và điền thông tin (tùy chọn — app vẫn chạy an toàn với dữ liệu mẫu khi chưa điền key):
   ```bash
   cp .env.example .env
   ```
   Các biến trong `.env`:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - `VITE_GEMINI_API_KEY`

### Run Command
```bash
npm run dev
```

### Live Link
- Production URL: `<Vercel Live Link Placeholder>`

## Tech Stack

- **Frontend:** React + TypeScript + Vite + React Router
- **Styling & Math Rendering:** Tailwind CSS + Lucide React + KaTeX (LaTeX) + Dark/Light Mode
- **Backend & AI Service:** Node.js (Express) + Python (FastAPI, Hybrid RAG `pgvector`, SymPy)
- **Database / Auth / Storage:** Supabase (PostgreSQL, Auth, RLS, Storage `private-docs`)
- **AI Integration:** Google Gemini (`gemini-3.5-flash-lite` & `gemini-3.5-flash` via `@google/genai`)
- **Deployment:** Vercel

## AI Usage (MANDATORY)

### AI Tools Used During Development

| Tool | Used for |
| ---- | -------- |
| Google Antigravity (Gemini) | Hỗ trợ dựng kiến trúc Frontend/Backend, xây dựng giao diện Dark/Light Bento, render KaTeX LaTeX, đồng bộ schema/RLS Supabase, tích hợp Gemini API và kiểm thử lỗi |
| Google AI Studio | Thử nghiệm prompt Structured JSON, kiểm tra khả năng đọc PDF multimodal và tối ưu đầu ra LaTeX cho các môn toán đại cương |

### AI in the Product
- **Models & Multimodal Pipeline:** Sử dụng `gemini-3.5-flash-lite` (tác vụ nhanh: trích xuất đề cương, tóm tắt bài học, quiz ghi nhớ, trắc nghiệm) và `gemini-3.5-flash` (tác vụ suy luận sâu: sinh đề tự luận kèm lời giải chi tiết & thang điểm) qua SDK `@google/genai` với chế độ Structured JSON (`responseMimeType: "application/json"`) và Multimodal `inlineData` đọc trực tiếp file PDF/ảnh. Hỗ trợ kết nối dịch vụ `ai-service/` (FastAPI + Hybrid RAG `pgvector` + chấm biểu thức toán học bằng SymPy).
- **Tính năng ứng dụng AI:**
  1. **Import & phân tích tài liệu PDF/ảnh/văn bản:** Đọc nội dung đề cương thật, tự bóc tách thành danh sách Chương và Chủ đề học tập rồi lưu vào Supabase (`courses`, `roadmap_topics`, `course_documents`, Storage `private-docs`).
  2. **Tổng hợp bài học chuẩn LaTeX/KaTeX:** Sinh tóm tắt kiến thức cốt lõi, công thức trọng tâm, ví dụ minh họa từng bước và bài tập ghi nhớ nhanh bám sát từng chủ đề, đồng thời lưu cache vào `roadmap_topics.cached_summary`.
  3. **Phòng Ôn tập (`/practice`):** Sinh đề **Quiz nhanh**, **Đề Giữa kỳ / Cuối kỳ**, **Đề Trắc nghiệm AI** (theo chương & độ khó) và **Đề Tự luận AI** kèm lời giải chi tiết & thang điểm.
- **Transparency:** Mọi nội dung do AI sinh ra đều được gắn cờ `aiGenerated: true` và hiển thị nhãn **`AI-generated`** / **`Gemini AI · Live`** rõ ràng trên giao diện.
- **Human-in-the-loop:** Sau khi AI trích xuất đề cương từ PDF hoặc văn bản, người dùng luôn kiểm tra danh sách chương/chủ đề, tự tick những phần đã học và chọn ngày thi/thời lượng mỗi ngày trước khi xác nhận tạo lộ trình.

## Pre-existing Code & Templates (MANDATORY)

- Khởi tạo dự án bằng `npm create vite@latest` (template `react-ts`).
- Thư viện giao diện, định tuyến và toán học mã nguồn mở: **Tailwind CSS** (`tailwindcss`, `@tailwindcss/vite`), **Lucide Icons** (`lucide-react`), **React Router** (`react-router-dom`) và **KaTeX** (`katex`).
- SDK chính thức: `@supabase/supabase-js` và `@google/genai`.

## Data & Responsibility

- **Data source:** Bộ dữ liệu mẫu môn **Đại số tuyến tính** (5 chương cốt lõi kèm lý thuyết và câu hỏi trắc nghiệm) được biên soạn phục vụ mục đích học tập & demo, không sử dụng dữ liệu cá nhân thật của sinh viên.
- **AI risks & mitigation:**
  - *Rủi ro ảo giác kiến thức (hallucination) hoặc trích xuất thiếu chương:* Kiểm soát bằng nhãn `AI-generated`, cơ chế Human-in-the-loop cho phép người dùng chỉnh sửa trước khi lưu, và luôn cung cấp sẵn bộ dữ liệu môn học đã được tiền xử lý.
  - *Rủi ro bảo mật API key / dữ liệu:* Không lưu key trong mã nguồn (`.env` bị chặn bởi `.gitignore`), không thu thập dữ liệu nhạy cảm.

## What's Next

- Hỗ trợ tải trực tiếp file PDF/DOCX đề cương và trích xuất tự động nhiều môn học cùng lúc.
- Bổ sung nhắc nhở ôn tập ngắt quãng (Spaced Repetition) cho các bài có cờ `needsReview` khi người dùng làm sai quiz.
- Tích hợp đăng nhập tài khoản sinh viên và đồng bộ lịch ôn thi sang Google Calendar.
