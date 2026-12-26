# MiuLearn Backend API (ROLE 1 — Backend & Database Lead)

REST API backend cho nền tảng **MiuLearn (StudyRoadmap)** — xây dựng bằng **Node.js + Express.js + Supabase (PostgreSQL, pgvector, Storage)**, triển khai đầy đủ **58 endpoints** theo hợp đồng [`StudyRoadmap_API_Design.xlsx`](../StudyRoadmap_API_Design.xlsx) (Sheet `Backend API`).

---

## 1. Chạy nhanh ở môi trường Local

```bash
cd backend
cp .env.example .env
npm install
npm run dev
```

- Server mặc định chạy tại: `http://localhost:5001`
- Healthcheck: `http://localhost:5001/health`
- **Swagger UI (tài liệu 58 endpoints cho FE1 & FE2):** `http://localhost:5001/api-docs`
- OpenAPI JSON: `http://localhost:5001/api-docs.json`

### Chế độ chạy không cần cấu hình Supabase (Standalone Local Dev)
Khi chưa điền `SUPABASE_URL` và `SUPABASE_SERVICE_ROLE_KEY` trong `backend/.env` (`DB_DRIVER=auto`), Backend tự động kích hoạt chế độ **in-memory + tự seed sẵn 3 môn mẫu (`Giải tích 1`, `Đại số`, `Giải tích 2`)** và `AI_MOCK_FALLBACK=true` để nhóm Frontend (Người 3 & 4) có thể test toàn bộ luồng Screen `00 → 05`, Schedule, Overdue và Checkpoints ngay lập tức.

### Chế độ Production / Supabase thật
1. Chạy lần lượt 4 file SQL trong [`../supabase/migrations/`](../supabase/migrations/).
2. Điền `SUPABASE_URL` và `SUPABASE_SERVICE_ROLE_KEY` vào `backend/.env` (và `DB_DRIVER=supabase`).
3. Seed 3 môn mẫu vào Supabase:
   ```bash
   npm run seed
   ```

---

## 2. Chạy bộ kiểm thử tự động (Unit + 58-Endpoint E2E)

```bash
cd backend
npm test
```

Bao gồm:
- `tests/roadmapScheduler.test.js`: kiểm thử thuật toán xếp lịch xác định (bảo toàn tiên quyết, ngày nghỉ `0 phút`, Daily Override không ảnh hưởng Weekly Template, phát hiện thiếu giờ + 3 gợi ý, chế độ `cram_exam_focus`).
- `tests/api.e2e.test.js`: kiểm thử End-to-End toàn bộ 13 routers / 58 endpoints, luồng Auth + Refresh Cookie rotation, Onboarding, Guest Demo (`POST /api/courses/demo`), Upload PDF/JSON + AI Callback, Diagnostic, Screen `03 → 05`, Schedule auto-recalculation, Overdue (cảnh báo `409` quá tải & mất gốc tiên quyết, cascade), Chapter/Final Checkpoint (`409` active session, Readiness Score, Revision Roadmap), cách ly dữ liệu `403` giữa các user, và Cronjobs.

---

## 3. Cấu trúc thư mục

```text
backend/
├── Dockerfile
├── .env.example
├── package.json
├── src/
│   ├── app.js, server.js, swagger.json
│   ├── config/env.js
│   ├── libs/            # supabase.js, db.js, aiClient.js, queue.js
│   ├── middlewares/     # auth.js, owner.js, internalAuth.js, upload.js, validateBody.js, rateLimit.js
│   ├── models/          # schemas.js (Zod)
│   ├── routes/          # 13 router files + index.js
│   ├── controllers/     # 13 controller files
│   ├── services/        # roadmapScheduler, auth, schedule, overdue, demo, course, roadmap, diagnostic, quiz, checkpoint, user, mail, internal
│   └── utils/           # dateUtils, errorHandler, tokenUtils, mathGraderFallback
└── tests/
    ├── roadmapScheduler.test.js
    └── api.e2e.test.js
```

Xem hướng dẫn deploy lên Render tại [`../DEPLOY_BACKEND_RENDER.md`](../DEPLOY_BACKEND_RENDER.md).
