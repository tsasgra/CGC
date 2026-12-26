# Raw PDF Sources

Tất cả 24 file PDF giáo trình / bài tập phân dạng / giải đề cương / kiểm tra ngắn của CLB Hỗ Trợ Học Tập (HUST) được lưu trực tiếp tại thư mục gốc của repo:

- `../../tailieu/giaitich/` (Giải tích 1 — Chương 1, 2, 3)
- `../../tailieu/daiso/` (Đại số tuyến tính — Chương 1, 2, 3, 4, 5)

Chạy script trích xuất:

```bash
python data/scripts/parse_pdf_to_md.py
```

Kết quả trích xuất (Markdown + JSON theo từng trang + manifest chống trùng lặp SHA-256) sẽ được lưu vào `data/parsed_json/`.
