# Quy ước làm việc nhóm — MiniHack 2026 (Trunk-Based Light)

Tài liệu này giúp cả nhóm code song song trong 7 tiếng mà không gặp merge conflict hay hỏng bản demo.

## 1. Chiến lược nhánh (Branching)
- Nhánh `main` **luôn luôn ở trạng thái chạy được** (`npm run build` không lỗi).
- Mỗi thành viên tách nhánh riêng từ `main` trước khi code:
  - Tính năng mới: `feat/<ten>` (VD: `feat/onboarding`, `feat/today-view`)
  - Sửa lỗi: `fix/<ten>` (VD: `fix/reschedule-bug`)
  - Tài liệu: `docs/<ten>` (VD: `docs/readme-update`)
- Kéo `main` mới nhất (`git pull origin main`) trước khi mở PR / merge.

## 2. Quy ước Commit (Conventional Commits)
Sử dụng tiền tố rõ ràng và commit đều đặn mỗi **45–60 phút**:
- `feat:` thêm tính năng mới
- `fix:` sửa lỗi
- `style:` chỉnh giao diện / CSS (không đổi logic)
- `docs:` cập nhật README, tài liệu
- `chore:` cấu hình, cài thư viện, dọn code

Ví dụ:
```bash
git commit -m "feat: add mastery assessment slider on onboarding page"
git commit -m "fix: rebalance makeup task to lightest future day"
```

## 3. Quy tắc CẤM TUYỆT ĐỐI
- **KHÔNG** chạy `git push --force` hoặc `git push -f` lên bất kỳ nhánh chung nào.
- **KHÔNG** sửa lịch sử commit đã push (`git rebase -i`, `git commit --amend` sau khi push).
- **KHÔNG** commit hoặc push file `.env`, `.env.local` chứa API key thật.

## 4. Mốc đóng băng code (Code Freeze)
- **Đóng băng commit trước 15:25** để dành thời gian build kiểm tra cuối, quay/chạy thử demo và chuẩn bị nộp bài.

## 5. Quy tắc sở hữu file (Chống Merge Conflict)
Mỗi màn hình và component nằm ở **1 file riêng biệt**, mỗi người chỉ sửa file trong phạm vi mình phụ trách:
- `src/types/study.ts` — Kiểu dữ liệu dùng chung (thống nhất trước khi sửa)
- `src/data/linearAlgebra.ts` — Dữ liệu mẫu môn Đại số tuyến tính
- `src/utils/scheduleEngine.ts` — Thuật toán chia lịch & bù bài
- `src/services/supabase.ts` — Lưu / tải kế hoạch học tập với Supabase
- `src/services/gemini.ts` — Import đề cương bằng Gemini 2.5 Flash
- `src/pages/Onboarding.tsx` — Màn hình chọn môn & đánh giá mức độ hiểu
- `src/pages/TodayView.tsx` — Màn hình học hôm nay + nút Bỏ lỡ / Bù bài
- `src/pages/TimetableView.tsx` — Màn hình tổng quan lịch ôn thi theo ngày
- `src/components/Sidebar.tsx`, `TaskCard.tsx`, `QuizModal.tsx`, `AiImportModal.tsx` — Các component dùng chung

## STRICT AI FILE LOCK RULE
- Trước khi sửa bất kỳ file nào, AI PHẢI kiểm tra nhánh Git hiện tại (`git branch --show-current`).
- Chỉ được phép chỉnh sửa file nằm trong đúng thư mục tương ứng với nhánh (`feat/dashboard` -> `src/pages/dashboard/`, `feat/roadmap` -> `src/pages/roadmap/`, `feat/courses` -> `src/pages/courses/`, `feat/auth` -> `src/pages/auth/`).
- TUYỆT ĐỐI KHÔNG chỉnh sửa `src/App.tsx`, `src/layouts/`, `src/types/`, `src/services/` hoặc thư mục của module khác (chỉ Tech Lead trên nhánh riêng mới được sửa).
