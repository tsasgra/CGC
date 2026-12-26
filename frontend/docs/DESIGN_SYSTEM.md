# MiuLearn Design System — Dark Modern Playful Bento Grid

Tài liệu quy chuẩn giao diện cho ứng dụng **MiuLearn** (nền tối sâu kết hợp các thẻ Bento màu sắc tươi sáng, bo góc lớn, thân thiện với sinh viên). Mọi thành viên và AI bắt buộc tuân thủ bảng màu, bo góc và typography dưới đây để đảm bảo 4 module ghép lại đồng nhất 100%.

---

## 1. Bảng màu chuẩn (Color Palette)

### Nền & Bề mặt tối (Dark Canvas & Surfaces)
| Vai trò | Mã màu | Tailwind class gợi ý |
| --- | --- | --- |
| Nền chính (App Background) | `#0E1117` | `bg-[#0E1117]` |
| Bề mặt tối (Banner / Card phụ / Modal) | `#1B202C` / `#1E2433` | `bg-[#1B202C]` / `bg-[#1E2433]` |
| Ô con bên trong thẻ Tím | `#181C26` | `bg-[#181C26]` |
| Hàng con bên trong thẻ Xanh ngọc | `#162028` | `bg-[#162028]` |
| Viền mảnh (Subtle Border) | `rgba(255, 255, 255, 0.05)` | `border-white/5` (input: `border-white/10`) |
| Chữ chính trên nền tối | `#F8FAFC` / `#FFFFFF` | `text-[#F8FAFC]` / `text-white` |
| Chữ phụ trên nền tối | `#94A3B8` | `text-[#94A3B8]` |

### Thẻ Bento màu nổi (Vibrant Bento Cards)
Dùng cho các block chính, luôn bo góc lớn `rounded-3xl` (`24px`):

| Nhóm màu | Mã màu | Công dụng chuẩn | Quy tắc chữ & phần tử bên trong |
| --- | --- | --- | --- |
| **Vàng nắng** | `#FCD34D` → `#FBBF24` | Mục tiêu điểm thi / Điểm số / Highlight | Chữ đậm `#111827`; nút CTA nền tối `#111827` chữ trắng `rounded-xl` |
| **Xanh dương hoàng gia** | `#4A78FF` / `#3B82F6` | Chuỗi ngày học / Primary CTA / Tab active | Chữ trắng `#FFFFFF` |
| **Tím pastel-đậm** | `#9B6BFF` / `#8B5CF6` | Thống kê kiến thức / Badge `AI-generated` / Cần ôn | Các ô con bên trong dùng nền tối `#181C26` bo `rounded-2xl` |
| **Cam đào / San hô** | `#FFD1B8` + `#F45D32` | Đếm ngược ngày thi / Cảnh báo / Badge `Bù bài` & Quá hạn | Chia 2 tầng hoặc chuyển sắc đào nhạt `#FFD1B8` sang cam san hô `#F45D32`, chữ trắng đậm trên nền cam |
| **Xanh ngọc** | `#2EC492` | Tiến độ môn học / Trạng thái `Đã học` (Hoàn thành) | Các hàng môn học bên trong dùng nền tối `#162028` kèm icon môn học nền trắng bo góc |

---

## 2. Bo góc & Khoảng cách (Radius & Spacing)

- **Thẻ Bento chính & Modal:** `rounded-3xl` (`24px`)
- **Banner chào mừng & Ô con trong thẻ:** `rounded-2xl` (`16px`)
- **Nút bấm chính (CTA) & Input:** `rounded-xl` (`12px`) hoặc `rounded-full` (pill)
- **Container nội dung chính:** `max-w-7xl mx-auto px-4 sm:px-6 py-6`
- **Khoảng cách lưới Bento:** `gap-4` hoặc `gap-5`

---

## 3. Typography

- **Font chữ:** `Plus Jakarta Sans` (fallback `Inter`, `system-ui`, `sans-serif`) — nét tròn, hiện đại, hỗ trợ tiếng Việt đầy đủ.
- **Tiêu đề thẻ:** `text-lg font-bold` hoặc `text-xl font-bold`
- **Số liệu nổi bật (KPI / Điểm số / Số ngày):** `text-4xl` – `text-5xl font-extrabold tracking-tight`
- **Nhãn / Chú thích phụ:** `text-xs` – `text-sm text-[#94A3B8]`

---

## 4. Tương tác & Component dùng chung

- **Nút CTA chính:** `bg-[#3B82F6] hover:bg-[#2563EB] text-white font-semibold rounded-xl` (hoặc `rounded-full`).
- **Nút CTA trên thẻ Vàng:** `bg-[#111827] hover:bg-[#1F2937] text-white font-semibold rounded-xl`.
- **Dropdown chọn môn:** Nền trắng sạch hoặc trắng mờ (`bg-white/90` / `bg-white`), chữ tối `#111827`, bo tròn `rounded-full` hoặc `rounded-xl`.
- **Input trên nền tối (Auth / Modal):** `bg-[#0E1117] border border-white/10 focus:border-[#3B82F6] rounded-xl text-white`.
