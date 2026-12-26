# Hướng dẫn Deploy MiuLearn Backend lên Vercel (Fluid Compute)

Backend Express.js đã được cấu hình sẵn để deploy trực tiếp lên **Vercel Functions** ([api/index.js](./backend/api/index.js) + [vercel.json](./backend/vercel.json)), không cần cấu hình Docker và **không bị ngủ (sleep) sau 15 phút như Render Free Tier**.

---

## 1. Cấu hình Supabase Project (Bắt buộc trên Vercel)

- **Project ID:** `rwqroehvirbdxuttbglf`
- **Supabase URL (`SUPABASE_URL`):** `https://rwqroehvirbdxuttbglf.supabase.co`
- **Publishable Key (Public/Client — chỉ dùng tham chiếu hoặc Frontend nếu cần):** `sb_publishable_2-IQEP8p9EYB6a1umhdzAw_fw6qYvhy`
- **SQL Editor:** https://supabase.com/dashboard/project/rwqroehvirbdxuttbglf/sql/new
- **Lấy Secret / Service Role Key:** https://supabase.com/dashboard/project/rwqroehvirbdxuttbglf/settings/api

> **Lưu ý bảo mật quan trọng:** Key `sb_publishable_...` là **public key** (bị chặn bởi RLS khi ghi DB/Storage). Backend bắt buộc phải dùng **Secret Key (`sb_secret_...` hoặc `service_role`)** lấy từ trang API Settings ở trên và chỉ dán vào `backend/.env` hoặc **Vercel Environment Variables** (tuyệt đối không commit secret key lên GitHub).

### Các bước khởi tạo DB trên Supabase
1. Mở [SQL Editor của project](https://supabase.com/dashboard/project/rwqroehvirbdxuttbglf/sql/new) và chạy lần lượt 4 file migration trong `supabase/migrations/` (`001` → `004`).
2. Seed 3 môn mẫu từ máy local (sau khi điền `SUPABASE_URL` và `SUPABASE_SERVICE_ROLE_KEY` vào `backend/.env`):
   ```bash
   cd backend
   npm run seed
   ```

---

## 2. Deploy Backend lên Vercel

1. Truy cập [Vercel Dashboard](https://vercel.com/new) → **Import Git Repository** (`https://github.com/tsasgra/CGC`, chọn nhánh `backend` hoặc sau khi merge vào `main`).
2. Cấu hình Project Settings:
   - **Framework Preset:** `Other`
   - **Root Directory:** `backend` *(rất quan trọng — chọn đúng thư mục `backend`)*
   - **Build Command:** để trống
   - **Output Directory:** để trống
3. Thêm **Environment Variables**:

| Biến môi trường | Giá trị Production |
| :--- | :--- |
| `NODE_ENV` | `production` |
| `DB_DRIVER` | `supabase` |
| `SUPABASE_URL` | `https://rwqroehvirbdxuttbglf.supabase.co` |
| `SUPABASE_SERVICE_ROLE_KEY` | `<Secret key (sb_secret_... hoặc service_role) từ Supabase Settings -> API>` |
| `BACKEND_PUBLIC_URL` | `https://<your-backend>.vercel.app` |
| `FRONTEND_URL` | `https://<your-frontend>.vercel.app` |
| `CORS_ORIGINS` | `https://<your-frontend>.vercel.app,http://localhost:5173` |
| `JWT_ACCESS_SECRET` | Chuỗi ngẫu nhiên 64 ký tự |
| `JWT_REFRESH_SECRET` | Chuỗi ngẫu nhiên 64 ký tự khác |
| `COOKIE_SECURE` | `true` |
| `COOKIE_SAME_SITE` | `none` |
| `AI_SERVICE_URL` | URL `ai-service` của Người 2 |
| `INTERNAL_API_KEY` | Khớp với Người 2 |
| `AI_MOCK_FALLBACK` | `false` *(hoặc `true` tạm nếu AI Service chưa deploy)* |
| `CRON_SECRET` | Chuỗi bí mật cho `/api/internal/cron/*` |

4. Bấm **Deploy** và kiểm tra:
   - `https://<your-backend>.vercel.app/health` → `{ "status": "ok", "dbDriver": "supabase" }`
   - `https://<your-backend>.vercel.app/api-docs` → Swagger UI 58 endpoints.

---

## 3. Lưu ý kỹ thuật khi chạy Express trên Vercel

1. **Giới hạn dung lượng upload 4.5 MB/request của Vercel Functions:**
   - Upload avatar (`POST /api/users/me/avatar`) và tài liệu PDF/DOCX/ảnh/JSON (`POST /api/courses/:id/documents`) đi qua Vercel Function sẽ bị giới hạn tối đa **4.5 MB** mỗi request (vượt mức sẽ trả `413`).
   - Khi demo nộp bài, hãy dùng file PDF/ảnh dưới `4 MB` (hoặc nâng cấp sang upload trực tiếp lên Supabase Storage bằng Signed URL nếu cần file `> 4.5 MB`).
2. **Cookie Refresh Token giữa 2 domain `.vercel.app`:**
   - Đã cấu hình sẵn `COOKIE_SECURE=true` và `COOKIE_SAME_SITE=none`. Frontend cần gọi Axios với `withCredentials: true`.
3. **Cronjobs (Tùy chọn):**
   - Có thể dùng Vercel Cron hoặc cron-job.org gọi `POST /api/internal/cron/overdue-daily` và `POST /api/internal/cron/study-reminders` kèm header `x-cron-secret`.
