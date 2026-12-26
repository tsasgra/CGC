# <Project Name>

> One-sentence pitch: Lộ trình ôn thi động cho sinh viên đại học: đánh giá mức độ hiểu theo chương -> tự chia lịch theo ngày thi -> học lý thuyết + quiz -> 1 chạm "Bỏ lỡ / Bù bài" tự cân bằng lại lịch; hỗ trợ cả môn tiền xử lý sẵn lẫn import đề cương bằng AI.

## Team

| Name | School | Role |
| ---- | ------ | ---- |
|      |        |      |
|      |        |      |
|      |        |      |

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

- **Frontend:** React + TypeScript + Vite
- **Styling:** Tailwind CSS + Lucide React
- **Database / Persistence:** Supabase (`study_plans` table with `jsonb`)
- **AI Integration:** Google Gemini 2.5 Flash API (`@google/genai`)
- **Deployment:** Vercel

## AI Usage (MANDATORY)

### AI Tools Used During Development

| Tool | Used for |
| ---- | -------- |
|      |          |

### AI in the Product
- **Model & Format:** Sử dụng `gemini-2.5-flash` với chế độ Structured JSON (`responseMimeType: "application/json"`) để chuyển văn bản đề cương môn học thành cấu trúc chương, bài học, tóm tắt lý thuyết và câu hỏi quiz (`CourseData`).
- **Transparency:** Mọi nội dung do AI sinh ra đều được gắn cờ `aiGenerated: true` và hiển thị nhãn **`AI-generated`** rõ ràng trên giao diện.
- **Human-in-the-loop:** Sau khi AI trích xuất đề cương, người dùng luôn có bước **xem trước, duyệt và chỉnh sửa** chương/bài học trước khi xác nhận tạo lịch ôn thi.

## Pre-existing Code & Templates (MANDATORY)

- Khởi tạo dự án bằng `npm create vite@latest` (template `react-ts`).
- Thư viện giao diện và biểu tượng mã nguồn mở: **Tailwind CSS** (`tailwindcss`, `@tailwindcss/vite`) và **Lucide Icons** (`lucide-react`).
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
