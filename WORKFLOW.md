# StudyRoadmap — Web Application Workflow

Tài liệu mô tả chi tiết toàn bộ luồng nghiệp vụ (user flow, system flow, AI pipeline và state machine) của ứng dụng web **StudyRoadmap**, được tổng hợp từ đặc tả [StudyRoadmap.docx](./StudyRoadmap.docx).

---

## Mục lục

1. [Bản đồ trang (Sitemap & Routing)](#1-bản-đồ-trang-sitemap--routing)
2. [Luồng tổng thể End-to-End (Master Flow)](#2-luồng-tổng-thể-end-to-end-master-flow)
3. [Workflow 1: Xác thực & Phiên đăng nhập (Auth)](#3-workflow-1-xác-thực--phiên-đăng-nhập-auth)
4. [Workflow 2: Khảo sát đầu vào (Onboarding)](#4-workflow-2-khảo-sát-đầu-vào-onboarding)
5. [Workflow 3: Khởi tạo khóa học, Tài liệu & AI Merger](#5-workflow-3-khởi-tạo-khóa-học-tài-liệu--ai-merger)
6. [Workflow 4: Kiểm tra đầu vào (Diagnostic) & Sinh lộ trình](#6-workflow-4-kiểm-tra-đầu-vào-diagnostic--sinh-lộ-trình)
7. [Workflow 5: Học hàng ngày, Micro-quiz & Checkpoint](#7-workflow-5-học-hàng-ngày-micro-quiz--checkpoint)
8. [Workflow 6: Quản lý lịch rảnh & Tự động cập nhật lộ trình](#8-workflow-6-quản-lý-lịch-rảnh--tự-động-cập-nhật-lộ-trình)
9. [Workflow 7: Cảnh báo & Xử lý chậm tiến độ (Delay Handling)](#9-workflow-7-cảnh-báo--xử-lý-chậm-tiến-độ-delay-handling)
10. [Workflow 8: Hồ sơ cá nhân, Thống kê & Nhắc học](#10-workflow-8-hồ-sơ-cá-nhân-thống-kê--nhắc-học)
11. [Vòng đời trạng thái của Topic (State Machine)](#11-vòng-đời-trạng-thái-của-topic-state-machine)
12. [Các hạng mục mở cần chốt (Open Questions)](#12-các-hạng-mục-mở-cần-chốt-open-questions)

---

## 1. Bản đồ trang (Sitemap & Routing)

> Phiên bản hiện tại chưa cần phân quyền Admin; mọi trang sau khi đăng nhập đều thuộc phạm vi tài khoản người học (User).

| Route | Yêu cầu Auth | Chức năng chính | Điều hướng tiếp theo |
| :--- | :---: | :--- | :--- |
| `/login` | Công khai | Đăng nhập (`username/email` + `password`), quên mật khẩu, *(tùy chọn: Google OAuth)* | `/`, `/onboarding`, `/register` |
| `/register` | Công khai | Đăng ký tài khoản (`họ, tên`, `username`, `email`, `password`) | `/onboarding`, `/login` |
| `/onboarding` | Bắt buộc (chỉ chạy 1 lần sau đăng ký) | Khảo sát đầu vào nhiều bước (`1 → 2 → 3`) & thiết lập lịch rảnh mặc định theo tuần | `/` hoặc `/courses/new` |
| `/` | Bắt buộc | **Dashboard**: đếm ngược ngày thi, danh sách bài học hôm nay, thanh tiến độ, banner cảnh báo trễ hạn | `/courses/new`, `/courses/:id/learn/:topicId`, `/courses/:id/roadmap`, Modal xử lý quá hạn |
| `/library` | Bắt buộc | Thư viện khóa học PDF nạp sẵn (Đại số, Giải tích...) | `/courses/new?baseCourseId=...` |
| `/schedule` | Bắt buộc | Thiết lập lịch rảnh theo tuần (weekly template) & ghi đè theo ngày (daily override) | Tự tính lại lộ trình → `/`, `/courses/:id/roadmap` |
| `/courses/new` | Bắt buộc | Chọn khóa PDF có sẵn, upload tài liệu riêng, nhập `exam_date`, tick kiến thức đã học | `/courses/:id/diagnostic` hoặc `/courses/:id/roadmap` |
| `/courses/:id/diagnostic` | Bắt buộc | Làm bài kiểm tra nhanh các kiến thức đã tick để đánh giá mức độ nắm vững | `/courses/:id/roadmap` |
| `/courses/:id/roadmap` | Bắt buộc | Xem lộ trình theo chương & ngày, trạng thái từng topic, tab xử lý bài quá hạn | `/courses/:id/learn/:topicId`, `/courses/:id/checkpoint/:checkpointId`, Modal xử lý quá hạn |
| `/courses/:id/learn/:topicId` | Bắt buộc | Học 1 topic: tóm tắt AI (KaTeX), trích dẫn PDF/trang gốc, *(AI Q&A)*, làm micro-quiz | Topic kế tiếp, `/courses/:id/roadmap`, `/courses/:id/checkpoint/:checkpointId` |
| `/courses/:id/checkpoint/:checkpointId` | Bắt buộc | Làm Chapter Checkpoint hoặc Final Checkpoint; xem đánh giá, giải thích + trích dẫn + lỗ hổng; tùy chọn tạo lộ trình ôn tập mới đến ngày thi | `/courses/:id/learn/:topicId` (ôn lại bài sai), `/courses/:id/roadmap` |
| `/profile` | Bắt buộc | Sửa thông tin cá nhân (tên, avatar, trường/ngành), xem thống kê & lịch sử làm bài, chỉnh lại khảo sát, bật/tắt nhắc học | `/onboarding` (chế độ chỉnh sửa), `/` |

---

## 2. Luồng tổng thể End-to-End (Master Flow)

```mermaid
flowchart LR
    A["1. Đăng nhập / Đăng ký"] --> B["2. Onboarding & Lịch rảnh"]
    B --> C["3. Chọn khóa / Upload & AI Merger"]
    C --> D["4. Diagnostic đầu vào"]
    D --> E["5. Lộ trình & Học hàng ngày"]
    E --> F["6. Chapter Checkpoint"]
    F -- "Còn chương / Ôn lỗ hổng" --> E
    F -- "Hoàn thành các chương" --> G["7. Final Checkpoint & Đánh giá"]
    G -- "User yêu cầu tạo lộ trình mới" --> H["8. Sinh lộ trình ôn tập mới đến ngày thi"]
    H --> E
    G -- "Không cần / Đã vững" --> I(["Sẵn sàng đi thi"])
```

> Trong suốt giai đoạn học tập (bước 5–8), các luồng hỗ trợ gồm **Dashboard (`/`)**, **Cập nhật lịch rảnh (`/schedule`)**, **Xử lý chậm tiến độ (Delay Handling)** và **Hồ sơ/Thống kê (`/profile`)** hoạt động song song và tự động đồng bộ với lộ trình.

---

## 3. Workflow 1: Xác thực & Phiên đăng nhập (Auth)

### Các bước thực hiện
1. **Đăng ký (`/register`)**:
   - Người dùng nhập: `họ`, `tên` (tạo tên hiển thị), `username`, `email`, `password` *(hoặc chọn Google OAuth nếu triển khai)*.
   - Backend validate trùng `username` / `email`, mã hóa mật khẩu bằng **bcrypt**, tạo bản ghi user với cờ `onboarding_completed = false`.
   - Cấp cặp **JWT Access Token + Refresh Token** → chuyển thẳng sang `/onboarding`.
2. **Đăng nhập (`/login`)**:
   - Hỗ trợ đăng nhập bằng `username` hoặc `email` kèm `password` (so khớp bcrypt).
   - Trả về **Access Token** (ngắn hạn) và **Refresh Token** (dài hạn, duy trì trạng thái đăng nhập).
   - Nếu `onboarding_completed = false` → `/onboarding`; ngược lại → `/` (Dashboard).
3. **Quên mật khẩu (`/login` → Forgot Password)**:
   - Người dùng nhập `email` đã đăng ký → hệ thống gửi link/mã đặt lại mật khẩu qua email → người dùng đặt mật khẩu mới (bcrypt) → đăng nhập lại.
4. **Duy trì phiên & Đăng xuất (Logout)**:
   - Khi Access Token hết hạn, client tự động gọi endpoint refresh bằng Refresh Token để lấy Access Token mới.
   - Nếu Refresh Token hết hạn hoặc bị thu hồi → xóa phiên cục bộ, điều hướng về `/login`.
   - Khi bấm Logout → hủy Refresh Token phía server (hoặc blacklist) và xóa token phía client → về `/login`.

```mermaid
sequenceDiagram
    actor User as Người dùng
    participant FE as Frontend Web
    participant API as Auth API
    participant DB as Database
    participant Mail as Email Service

    alt Đăng ký mới
        User->>FE: Điền họ tên, username, email, password tại /register
        FE->>API: POST /auth/register
        API->>DB: Kiểm tra trùng username/email & hash password bằng bcrypt
        DB-->>API: Lưu user (onboarding_completed = false)
        API-->>FE: Trả Access Token + Refresh Token
        FE-->>User: Chuyển hướng tới /onboarding
    else Đăng nhập
        User->>FE: Nhập username/email + password tại /login
        FE->>API: POST /auth/login
        API->>DB: Tìm user & verify bcrypt
        DB-->>API: Hợp lệ (kèm onboarding_completed)
        API-->>FE: Trả Access Token + Refresh Token
        FE-->>User: Chuyển tới / (hoặc /onboarding nếu chưa khảo sát)
    else Quên mật khẩu
        User->>FE: Nhập email khôi phục
        FE->>API: POST /auth/forgot-password
        API->>Mail: Gửi link đặt lại mật khẩu
        User->>FE: Mở link & nhập mật khẩu mới
        FE->>API: POST /auth/reset-password
        API->>DB: Cập nhật bcrypt password mới
        API-->>FE: Thành công -> về /login
    else Làm mới phiên tự động
        FE->>API: Gọi API nghiệp vụ (Access Token hết hạn -> 401)
        FE->>API: POST /auth/refresh (gửi Refresh Token)
        API-->>FE: Cấp Access Token mới (hoặc 401 -> buộc đăng nhập lại)
    end
```

---

## 4. Workflow 2: Khảo sát đầu vào (Onboarding)

Khảo sát chạy **1 lần duy nhất** ngay sau khi đăng ký tại `/onboarding`, giao diện dạng wizard nhiều bước (`Bước 1 → Bước 2 → Bước 3`), tương tác chọn thẻ `A/B/C/D`. Người dùng có thể mở lại để chỉnh sửa bất kỳ lúc nào trong `/profile`.

### Dữ liệu thu thập & Tác động hệ thống

| Bước | Thông tin thu thập | Ví dụ lựa chọn | Tác động lên hệ thống |
| :---: | :--- | :--- | :--- |
| **Bước 1** | Đối tượng hiện tại | Sinh viên năm 1–4, học sinh THPT... | Ngữ cảnh & mức độ diễn giải của AI |
| **Bước 1** | Mục tiêu điểm | Qua môn / Khá / Giỏi | Điều chỉnh **độ sâu câu hỏi quiz** & **mật độ ôn tập** |
| **Bước 2** | Phong cách học | Rải đều mỗi ngày / Dồn cuối tuần / Phiên ngắn | Tham số ưu tiên khi phân bổ thời lượng mỗi phiên học |
| **Bước 2** | Khung giờ hay học nhất | Sáng / Chiều / Tối / Khuya | *(Tùy chọn)* Mốc gửi email nhắc học |
| **Bước 3** | Thời gian rảnh mặc định theo tuần | Nhập số giờ cho từng thứ `T2 → CN` (ngày bận đặt `0h`) | Tạo **Weekly Schedule Template** làm đầu vào xếp lộ trình |

```mermaid
flowchart LR
    Reg["Hoàn tất đăng ký"] --> S1["Bước 1: Đối tượng và Mục tiêu điểm"]
    S1 --> S2["Bước 2: Phong cách học và Khung giờ học"]
    S2 --> S3["Bước 3: Nhập giờ rảnh mặc định T2 đến CN"]
    S3 --> Save["Lưu Onboarding Profile và Weekly Template"]
    Save --> Flag["Đặt onboarding_completed = true"]
    Flag --> Dest["Chuyển tới / Dashboard hoặc gợi ý tạo khóa /courses/new"]
```

---

## 5. Workflow 3: Khởi tạo khóa học, Tài liệu & AI Merger

Hệ thống tách biệt rõ ràng dữ liệu **dùng chung (`scope: shared`)** đã được nạp sẵn để tối ưu tốc độ và chi phí AI, với dữ liệu **cá nhân (`scope: private`)** được cô lập tuyệt đối theo từng người dùng.

### 5.1. Luồng nạp sẵn khóa dùng chung (Dev Seed Pipeline — chạy 1 lần)
Áp dụng cho thư viện `/library` (giai đoạn đầu: **Đại số**, **Giải tích**):
1. Lưu file PDF chuẩn lên Object Storage (S3 / Supabase Storage).
2. Chạy Seed Script 1 lần: trích xuất văn bản **giữ nguyên công thức toán (`Markdown + LaTeX`)** → chia chunk theo trang → sinh & lưu vector embedding (`scope: shared`).
3. Nạp sẵn **Base Syllabus Tree** (`Chương → Topic → Thứ tự tiên quyết → Thời lượng ước tính → Số trang gốc`).
4. Nhờ đó, khi người dùng chọn khóa sẵn, hệ thống tạo lộ trình ngay lập tức mà **không phải chờ AI đọc lại PDF gốc**.

### 5.2. Luồng tạo khóa học của người dùng (`/courses/new`)
Người dùng có 3 kịch bản đầu vào:

- **Kịch bản A — Chỉ dùng khóa PDF có sẵn**:
  - Clone trực tiếp `Base Syllabus Tree` vào khóa học của user → chuyển ngay sang bước nhập `exam_date` & tick kiến thức đã biết.
- **Kịch bản B — Khóa PDF có sẵn + Upload tài liệu cá nhân**:
  - Hỗ trợ `PDF`, `DOCX`, ảnh chụp slide / đề cương / đề thi cũ (kiểm tra giới hạn dung lượng & số trang).
  - Người dùng chọn vai trò file *(hoặc để AI tự nhận diện)*: **Tài liệu học bổ sung** hay **Đề cương / Đề thi cũ**.
  - Đẩy vào **Background Job**: trích xuất giữ công thức toán → chunking → lưu vector embedding (`scope: private`, cô lập theo `user_id`).
  - **AI Merger** hợp nhất vào `Base Syllabus Tree`:
    - Kiến thức trùng lặp → **gộp thêm nguồn tham chiếu** (`file`, `số trang/slide`) vào đúng topic có sẵn.
    - Kiến thức mới chưa có trong khóa gốc → **tạo topic mới** và chèn vào chương phù hợp.
    - Đề cương / đề thi cũ → **gắn cờ trọng tâm thi** (`is_exam_focus`) hoặc **gợi ý ẩn phần ngoài phạm vi**.
- **Kịch bản C — Chỉ upload tài liệu riêng *(môn ngoài Đại số, Giải tích)***:
  - Chạy Background Job trích xuất & embedding (`scope: private`).
  - AI tự bóc mục lục / cấu trúc nội dung để **dựng cây kiến thức mới hoàn chỉnh**.

```mermaid
flowchart TD
    subgraph Seed ["Luồng nạp sẵn của Dev - Chạy 1 lần"]
        PDFShared["PDF chuẩn: Đại số, Giải tích"] --> ObjStore["Lưu Object Storage - S3/Supabase"]
        ObjStore --> SeedExtract["Extract giữ công thức Markdown + LaTeX"]
        SeedExtract --> SeedEmbed["Chunk theo trang -> Vector Embedding scope: shared"]
        SeedExtract --> BaseTree["Nạp sẵn Base Syllabus Tree"]
    end

    subgraph UserFlow ["Luồng người dùng tại /courses/new"]
        PickMode{"Chọn nguồn tài liệu"}
        PickMode -- "Chỉ khóa có sẵn" --> Clone["Clone trực tiếp Base Syllabus Tree"]

        PickMode -- "Khóa sẵn + Tài liệu riêng" --> UploadMix["Upload PDF/DOCX/Ảnh - Kiểm tra giới hạn"]
        PickMode -- "Chỉ tài liệu riêng" --> UploadOnly["Upload PDF/DOCX/Ảnh - Kiểm tra giới hạn"]

        UploadMix --> FileRole1["Chọn vai trò file hoặc AI tự nhận diện"]
        UploadOnly --> FileRole2["Chọn vai trò file hoặc AI tự nhận diện"]

        FileRole1 --> BG1["Background Job: Extract LaTeX -> Chunk -> Vector scope: private"]
        FileRole2 --> BG2["Background Job: Extract LaTeX -> Chunk -> Vector scope: private"]

        BaseTree -.-> Clone
        BaseTree -.-> Merger
        BG1 --> Merger["AI Merger hợp nhất cây kiến thức"]
        Merger --> M1["Trùng lặp -> Gộp nguồn file, trang vào topic sẵn"]
        Merger --> M2["Kiến thức mới -> Tạo topic mới chèn đúng chương"]
        Merger --> M3["Đề cương/Đề thi -> Gắn cờ trọng tâm hoặc gợi ý ẩn ngoài phạm vi"]

        BG2 --> BuildNew["AI bóc mục lục và nội dung -> Dựng cây kiến thức mới"]
    end

    Clone --> ReadyTree["Cây kiến thức khóa học hoàn chỉnh"]
    M1 --> ReadyTree
    M2 --> ReadyTree
    M3 --> ReadyTree
    BuildNew --> ReadyTree
    ReadyTree --> NextStep["Nhập exam_date và tick kiến thức đã học"]
```

---

## 6. Workflow 4: Kiểm tra đầu vào (Diagnostic) & Sinh lộ trình

### Các bước thực hiện
1. **Khai báo mục tiêu & kiến thức sẵn có (`/courses/new`)**:
   - Nhập ngày thi (`exam_date`).
   - Hiển thị cây kiến thức vừa tạo (`Chương → Topic`). Người dùng tick vào những topic mình tự đánh giá là **đã học rồi**.
2. **Kiểm tra chẩn đoán (`/courses/:id/diagnostic`)**:
   - Nếu người dùng **không tick** topic nào → bỏ qua bài test, đi thẳng tới bước sinh lộ trình.
   - Nếu người dùng **có tick** → AI sinh bài check ngắn tập trung đúng vào các topic đã tick (công thức định dạng LaTeX, render bằng KaTeX).
   - Sau khi nộp bài, AI chấm điểm và phân loại từng topic đã kiểm tra:
     - **Vững**: đánh dấu `completed` hoặc giảm ưu tiên ôn.
     - **Còn hổng**: đưa vào lộ trình kèm ghi chú/refer trực tiếp phần kiến thức cần học lại.
     - **Chưa biết**: giữ nguyên trạng thái `pending` để học đầy đủ.
3. **Thuật toán sinh lộ trình (Roadmap Scheduler)**:
   - **Đầu vào**: Cây kiến thức (đã cập nhật theo kết quả Diagnostic) + Thứ tự tiên quyết + Mốc Chapter/Final Checkpoint + Hồ sơ Onboarding + Lịch rảnh (`Weekly Template` kết hợp `Daily Override`) + `exam_date`.
   - **Xử lý**: Gán ngày học dự kiến (`scheduled_date`) cho toàn bộ các topic cần học từ `today` đến trước `exam_date`, đảm bảo không vi phạm quan hệ tiên quyết.
   - **Kiểm tra quỹ thời gian**:
     - Nếu `Tổng thời lượng cần học <= Tổng quỹ giờ rảnh` → Lưu lộ trình → Chuyển sang `/courses/:id/roadmap`.
     - Nếu **thiếu giờ** → Hiển thị cảnh báo thiếu giờ kèm 3 gợi ý xử lý:
       1. Tăng giờ rảnh trong `/schedule`.
       2. Chuyển sang chế độ ôn cấp tốc (tối ưu phần trọng tâm thi).
       3. Chọn skip bớt một số bài ít ưu tiên.

```mermaid
flowchart TD
    Tree["Cây kiến thức đã dựng"] --> InputExam["User nhập exam_date và xem cây kiến thức"]
    InputExam --> Tick{"User có tick topic đã học?"}

    Tick -- "Không" --> CalcSchedule["Chạy thuật toán xếp lịch đến exam_date"]
    Tick -- "Có" --> GenDiag["AI tạo bài Diagnostic ngắn cho các topic đã tick"]
    GenDiag --> DoDiag["User làm bài tại /courses/:id/diagnostic"]
    DoDiag --> EvalDiag["AI chấm điểm và phân loại từng topic"]

    EvalDiag --> Strong["Vững -> Đánh dấu completed hoặc giảm ưu tiên"]
    EvalDiag --> Gap["Còn hổng -> Refer kiến thức cần học lại vào lộ trình"]
    EvalDiag --> Unknown["Chưa biết -> Giữ pending học đầy đủ"]

    Strong --> CalcSchedule
    Gap --> CalcSchedule
    Unknown --> CalcSchedule

    CalcSchedule --> TimeCheck{"Tổng giờ rảnh đủ trước exam_date?"}
    TimeCheck -- "Đủ" --> SaveRM["Lưu lộ trình và gắn scheduled_date"]
    TimeCheck -- "Thiếu giờ" --> Warn["Cảnh báo thiếu giờ: Gợi ý tăng giờ / ôn cấp tốc / skip bớt bài"]
    Warn --> SaveRM
    SaveRM --> ViewRM["Mở /courses/:id/roadmap"]
```

---

## 7. Workflow 5: Học hàng ngày, Micro-quiz & Checkpoint

### 7.1. Dashboard & Chọn bài học (`/`)
- Hiển thị đồng hồ **đếm ngược số ngày tới kỳ thi** của từng môn.
- Danh sách **"Hôm nay học gì"** tự động co giãn vừa khít số giờ rảnh của ngày hôm nay; nếu hôm nay đặt `0h` → hiển thị thông báo **Ngày nghỉ**.
- **Thanh tiến độ** tách rõ 3 phần: `Đã học (completed)` / `Đã bỏ qua (skipped)` / `Còn lại`.
- Nếu có bài trễ hạn → hiển thị **Banner cảnh báo chậm tiến độ** (bấm vào mở thẳng Modal xử lý).

### 7.2. Học 1 Topic & Micro-quiz (`/courses/:id/learn/:topicId`)
1. Khi user mở bài đang `pending` → chuyển sang `in_progress`.
2. Hiển thị nội dung học từ RAG (`shared` + `private` chunks của khóa):
   - **Tóm tắt kiến thức chính** do AI tổng hợp (công thức toán render bằng **KaTeX**).
   - **Trích dẫn nguồn gốc** chính xác (tên file PDF/tài liệu, số trang/slide gốc).
   - *(Tùy chọn)* **Khung hỏi đáp nhanh với AI** theo ngữ cảnh bài học hiện tại.
3. **Làm Micro-quiz** ngay sau bài học:
   - Gồm `3–5 câu` (trắc nghiệm / đúng-sai / điền khuyết), định dạng LaTeX → render KaTeX.
   - Chấm điểm, lưu vào `attempt_history`.
   - Nếu **đạt ngưỡng** (ví dụ `>= 80%`) → tự động chuyển trạng thái topic sang `completed`.
   - Nếu **chưa đạt** → hiển thị giải thích chi tiết (KaTeX) và cho làm lại.

### 7.3. Chapter Checkpoint & Final Checkpoint (`/courses/:id/checkpoint/:checkpointId`)
- **Chapter Checkpoint (cuối mỗi chương)**:
  - Bài kiểm tra tổng hợp chương gồm `10–20 câu`, có **timer** đếm ngược, toàn bộ công thức render bằng **KaTeX**.
  - Nộp bài (hoặc hết giờ tự nộp) → lưu `attempt_history` → chấm điểm, hiển thị giải thích đáp án kèm **trích dẫn trang PDF gốc**.
  - Hệ thống tự lọc các câu làm sai → ánh xạ về topic tương ứng → chuyển trạng thái các topic đó sang **`needs_review`** và gắn link nhảy thẳng về `/courses/:id/learn/:topicId` để ôn lại.
- **Final Checkpoint (checkpoint tổng trước thi)**:
  - Tổng hợp toàn bộ các chương theo **tỷ trọng**, giả lập **thời gian thi thật**.
  - Bao gồm cả câu hỏi của các bài đã `skipped` *(hoặc cho phép bật/tắt tùy chọn)* để đánh giá thực chất năng lực.
  - Nộp bài (hoặc hết giờ) → lưu `attempt_history` → chấm điểm, giải thích đáp án kèm trích dẫn PDF gốc → tính **Readiness Score (điểm sẵn sàng đi thi)** và **báo cáo đánh giá lỗ hổng** theo từng chương/topic.
  - **Tạo lộ trình ôn tập mới đến ngày thi (nếu người dùng yêu cầu)**:
    - Từ màn hình đánh giá sau Final Checkpoint, nếu vẫn còn thời gian trước `exam_date` và còn lỗ hổng kiến thức, hệ thống hiển thị tùy chọn **"Tạo lộ trình ôn tập mới đến ngày thi"**.
    - Nếu người dùng **yêu cầu**: hệ thống gom toàn bộ topic làm sai / còn yếu (kể cả phần `skipped` bị hổng nếu user chọn bổ sung), đặt trạng thái `needs_review` và chạy lại thuật toán xếp lịch phân bổ từ hiện tại đến trước `exam_date` theo quỹ lịch rảnh còn lại (có cảnh báo nếu thiếu giờ) → cập nhật `/courses/:id/roadmap` để ôn tập vòng mới.
    - Nếu người dùng **không yêu cầu**: giữ nguyên kết quả đánh giá, người dùng có thể tự bấm từng link bài yếu để xem lại hoặc kết thúc ôn tập.

```mermaid
flowchart TD
    Dash["/ Dashboard hoặc /courses/:id/roadmap"] --> OpenTopic["Mở /courses/:id/learn/:topicId"]
    OpenTopic --> SetInProg["Cập nhật topic -> in_progress"]
    SetInProg --> StudyUI["Xem tóm tắt AI bằng KaTeX + Trích dẫn tên file và trang gốc"]
    StudyUI --> AskAI["Tùy chọn: Hỏi đáp nhanh với AI theo ngữ cảnh bài"]
    AskAI --> StudyUI
    StudyUI --> StartMQ["Làm Micro-quiz 3-5 câu"]
    StartMQ --> GradeMQ["Chấm điểm và lưu attempt_history"]
    GradeMQ --> PassMQ{"Điểm >= ngưỡng 80%?"}

    PassMQ -- "Chưa đạt" --> ShowExpMQ["Xem giải thích KaTeX và ôn lại"]
    ShowExpMQ --> StudyUI
    PassMQ -- "Đạt" --> SetDone["Tự động chuyển topic -> completed"]

    SetDone --> CheckChEnd{"Hoàn thành các bài trong chương?"}
    CheckChEnd -- "Chưa" --> Dash
    CheckChEnd -- "Rồi" --> OpenCCP["Mở Chapter Checkpoint 10-20 câu có timer"]
    OpenCCP --> SubmitCCP["Nộp bài hoặc hết giờ -> Chấm điểm + Trích dẫn PDF gốc + Lưu attempt_history"]
    SubmitCCP --> WrongTopics{"Có topic nào trả lời sai?"}
    WrongTopics -- "Có" --> FlagReview["Chuyển topic sai -> needs_review + Tạo link nhảy thẳng về bài học"]
    FlagReview --> ReScheduleReview["Đưa bài needs_review vào lịch ôn"]
    ReScheduleReview --> Dash
    WrongTopics -- "Không" --> CheckAllCh{"Đã sẵn sàng thi / Xong các chương?"}
    CheckAllCh -- "Chưa" --> Dash
    CheckAllCh -- "Rồi" --> OpenFCP["Mở Final Checkpoint - Tỷ trọng toàn khóa + Giả lập giờ thi thật"]
    OpenFCP --> SubmitFCP["Chấm điểm + Giải thích PDF gốc + Lưu attempt_history"]
    SubmitFCP --> EvalFCP["Hiển thị Readiness Score và Đánh giá lỗ hổng theo chương/topic"]
    EvalFCP --> AskNewRM{"User yêu cầu tạo lộ trình mới đến exam_date?"}
    AskNewRM -- "Không" --> DoneFCP(["Kết thúc hoặc tự chọn bài yếu để ôn thủ công"])
    AskNewRM -- "Có" --> GenRevRM["Lọc topic sai/yếu -> needs_review và xếp lộ trình ôn mới theo lịch rảnh đến exam_date"]
    GenRevRM --> CapRev{"Quỹ giờ còn lại đủ?"}
    CapRev -- "Thiếu giờ" --> WarnRev["Cảnh báo thiếu giờ: Gợi ý tăng giờ / ưu tiên trọng tâm thi"]
    WarnRev --> Dash
    CapRev -- "Đủ" --> Dash
```

---

## 8. Workflow 6: Quản lý lịch rảnh & Tự động cập nhật lộ trình

Tại `/schedule`, người dùng quản lý quỹ thời gian học theo 2 tầng mà không lo phá vỡ lịch cố định dài hạn:

1. **Lịch rảnh theo tuần (Weekly Template)**:
   - Nhập số giờ rảnh cố định cho từng thứ từ `T2 → CN` (ngày bận đặt `0h`).
2. **Lịch rảnh theo ngày cụ thể (Daily Override)**:
   - Chọn 1 ngày bất kỳ trên lịch để tăng giờ, giảm giờ hoặc nghỉ đột xuất (`0h`).
   - Chỉ áp dụng cho ngày được chọn, **không ảnh hưởng** đến Weekly Template của các tuần kế tiếp.
3. **Cơ chế tự động tái lập lộ trình ngay khi lưu (Auto-Recalculation)**:
   - **Giữ nguyên** tất cả bài đã `completed` và `skipped`.
   - **Phân bổ lại** toàn bộ bài chưa hoàn thành (`pending`, `in_progress`, `needs_review`) khớp với quỹ giờ mới.
   - **Bảo toàn** thứ tự kiến thức tiên quyết (prerequisite order) và các mốc checkpoint.
   - Nếu tổng quỹ giờ rảnh mới **không đủ** trước `exam_date` → bật cảnh báo thiếu giờ kèm gợi ý tăng giờ / ôn cấp tốc / skip bớt bài.

```mermaid
flowchart TD
    OpenSched["Mở /schedule"] --> EditType{"Loại cập nhật"}
    EditType -- "Lịch cố định tuần" --> Weekly["Chỉnh Weekly Template T2 đến CN - 0h là ngày nghỉ"]
    EditType -- "Ngoại lệ 1 ngày" --> Daily["Chỉnh Daily Override cho ngày cụ thể - Không ảnh hưởng tuần sau"]

    Weekly --> SaveSched["Bấm Lưu thay đổi"]
    Daily --> SaveSched

    SaveSched --> LockDone["Giữ nguyên các topic completed và skipped"]
    LockDone --> CollectOpen["Thu thập topic pending, in_progress, needs_review"]
    CollectOpen --> ReAlloc["Phân bổ lại scheduled_date theo quỹ giờ mới - Giữ thứ tự tiên quyết và mốc checkpoint"]
    ReAlloc --> CheckCap{"Quỹ giờ mới đủ trước exam_date?"}

    CheckCap -- "Đủ" --> UpdateOK["Cập nhật lộ trình và Dashboard ngay lập tức"]
    CheckCap -- "Thiếu giờ" --> WarnCap["Hiển thị cảnh báo thiếu giờ + Gợi ý tăng giờ / ôn cấp tốc / skip bớt bài"]
    WarnCap --> UpdateOK
```

---

## 9. Workflow 7: Cảnh báo & Xử lý chậm tiến độ (Delay Handling)

### 9.1. Cơ chế phát hiện trễ hạn
- **Điều kiện**: `scheduled_date < today` **VÀ** `status NOT IN (completed, skipped)` → hệ thống tự động gắn cờ **quá hạn (`overdue`)**.
- **Thời điểm kích hoạt**:
  - Kiểm tra tự động mỗi khi người dùng mở ứng dụng.
  - *(Tùy chọn)* Cronjob chạy cuối ngày để tổng hợp & gửi thông báo/email nhắc nhở.

### 9.2. Luồng xử lý tương tác của người dùng
- Giao diện hiển thị đồng thời **Banner cảnh báo** trên `/` (Dashboard) và **Tab "Quá hạn"** trong `/courses/:id/roadmap`.
- Người dùng bấm mở **Modal xử lý bài quá hạn**, có thể chọn **lẻ 1 bài** hoặc **chọn hàng loạt nhiều bài**, sau đó chọn 1 trong 3 phương án:
  1. **Đẩy sang ngày khác**:
     - Chọn ngày mục tiêu trước `exam_date`.
     - Chọn chế độ **Gộp vào ngày đó** (hệ thống cảnh báo nếu tổng thời lượng vượt quá số giờ rảnh ngày đó) **HOẶC** **Tịnh tiến dây chuyền** các bài phía sau.
  2. **Đẩy sang tuần khác**:
     - Chọn tuần mục tiêu trước tuần thi.
     - Hệ thống tự động chia đều lại các bài được chọn vào các ngày còn trống trong tuần đó.
  3. **Bỏ qua luôn (`skipped`)**:
     - Nếu bài là **kiến thức nền tảng (prerequisite)** của các bài sau → hiển thị cảnh báo rủi ro mất gốc trước khi xác nhận.
     - Chuyển trạng thái sang `skipped`, vẫn hiển thị **làm mờ trên lộ trình** để người dùng có thể khôi phục (restore) lại bất kỳ lúc nào.
- *(Tùy chọn)* Tăng bộ đếm số lần dời (`reschedule_count`) mỗi khi dời ngày/tuần → nhắc nhở nếu 1 bài bị dời quá nhiều lần.

```mermaid
flowchart TD
    Trigger["Mở app hoặc Cronjob cuối ngày"] --> Detect{"Có bài scheduled_date < today và chưa completed/skipped?"}
    Detect -- "Không" --> Normal["Trạng thái bình thường"]
    Detect -- "Có" --> FlagOD["Gắn cờ overdue"]
    FlagOD --> UIAlert["Hiện Banner trên Dashboard và Tab Quá hạn trong Roadmap"]
    UIAlert --> OpenModal["User mở Modal xử lý - Chọn 1 bài hoặc nhiều bài"]

    OpenModal --> Choice{"Chọn hướng xử lý"}

    Choice -- "1. Đẩy sang ngày khác" --> PickDay["Chọn ngày mục tiêu < exam_date"]
    PickDay --> DayMode{"Gộp ngày hay Tịnh tiến?"}
    DayMode -- "Gộp vào ngày đó" --> CapWarn{"Vượt giờ rảnh ngày đó?"}
    CapWarn -- "Có" --> ShowCapWarn["Cảnh báo quá tải ngày và xác nhận"]
    ShowCapWarn --> ApplyResched["Cập nhật scheduled_date, gỡ cờ overdue, tăng reschedule_count"]
    CapWarn -- "Không" --> ApplyResched
    DayMode -- "Tịnh tiến dây chuyền" --> Cascade["Dịch chuyển các bài phía sau và kiểm tra giới hạn exam_date"]
    Cascade --> ApplyResched

    Choice -- "2. Đẩy sang tuần khác" --> PickWeek["Chọn tuần mục tiêu < tuần thi"]
    PickWeek --> AutoSplit["Hệ thống tự chia vào các ngày còn trống trong tuần đó"]
    AutoSplit --> ApplyResched

    Choice -- "3. Bỏ qua luôn" --> CheckPrereq{"Là kiến thức nền tảng?"}
    CheckPrereq -- "Có" --> WarnPrereq["Cảnh báo ảnh hưởng kiến thức sau và xác nhận"]
    WarnPrereq --> SetSkip["Chuyển topic -> skipped, làm mờ trên lộ trình để có thể khôi phục"]
    CheckPrereq -- "Không" --> SetSkip

    ApplyResched --> CheckCount{"reschedule_count vượt ngưỡng? - Tùy chọn"}
    CheckCount -- "Có" --> Nudge["Hiển thị nhắc nhở không nên trì hoãn bài này thêm"]
    CheckCount -- "Không" --> Done(["Cập nhật Dashboard và Roadmap"])
    Nudge --> Done
    SetSkip --> Done
```

---

## 10. Workflow 8: Hồ sơ cá nhân, Thống kê & Nhắc học

Tại `/profile`, người dùng quản lý tài khoản và theo dõi toàn bộ quá trình học:

- **Thông tin cá nhân**: Cập nhật họ tên hiển thị, upload avatar, trường/ngành học.
- **Thống kê & Lịch sử (`attempt_history`)**:
  - Tổng số bài đã học (`completed`), tỷ lệ hoàn thành theo từng môn.
  - Danh sách lịch sử điểm Micro-quiz, Chapter Checkpoint và Final Checkpoint (xem lại chi tiết bài làm & đáp án KaTeX).
- **Chỉnh sửa khảo sát Onboarding**:
  - Mở lại biểu mẫu khảo sát đầu vào để cập nhật mục tiêu điểm, phong cách học hoặc khung giờ học → áp dụng cho các lần sinh quiz/ôn tập tiếp theo.
- **Cài đặt nhắc học *(tùy chọn)***:
  - Bật/tắt nhận email nhắc lịch học hàng ngày theo khung giờ đã chọn ở Onboarding và/hoặc email cảnh báo bài quá hạn cuối ngày.

```mermaid
flowchart LR
    Profile["/profile"] --> EditInfo["Sửa tên, upload avatar, trường/ngành"]
    Profile --> ViewStats["Xem thống kê tiến độ và lịch sử điểm Quiz/Checkpoint"]
    Profile --> RedoOnboard["Làm lại / sửa khảo sát Onboarding"]
    Profile --> ToggleMail["Bật/tắt email nhắc lịch học - Tùy chọn"]

    ToggleMail -.-> CronMail["Cronjob gửi email nhắc học theo khung giờ và cảnh báo cuối ngày"]
```

---

## 11. Vòng đời trạng thái của Topic (State Machine)

Mỗi topic trong lộ trình có **1 trạng thái chính** (`pending`, `in_progress`, `needs_review`, `completed`, `skipped`) và **cờ phụ độc lập** (`overdue = true/false`, `is_exam_focus`, `reschedule_count`).

```mermaid
stateDiagram-v2
    [*] --> pending : Sinh lộ trình mới
    [*] --> completed : Diagnostic đánh giá Vững

    pending --> in_progress : User mở bài học
    pending --> skipped : User chọn Bỏ qua

    in_progress --> completed : Đạt Micro-quiz >= 80%
    in_progress --> skipped : User chọn Bỏ qua

    completed --> needs_review : Làm sai topic này ở Chapter/Final Checkpoint

    needs_review --> in_progress : User bấm link nhảy về ôn lại
    needs_review --> completed : Làm lại Micro-quiz đạt ngưỡng
    needs_review --> skipped : User chọn Bỏ qua

    skipped --> pending : User khôi phục bài từ lộ trình mờ
    skipped --> needs_review : Sai ở Final Checkpoint và user yêu cầu tạo lộ trình ôn mới
```

> **Quy tắc cờ `overdue`**: Tự động bật khi `scheduled_date < today` và trạng thái thuộc `{pending, in_progress, needs_review}`. Tự động tắt khi topic được chuyển sang `completed`, `skipped`, hoặc được dời sang `scheduled_date >= today`.

---

## 12. Các hạng mục mở cần chốt (Open Questions)

Trong tài liệu đặc tả gốc có một số tính năng đang để dấu `?` (cần đội ngũ chốt phạm vi cho phiên bản MVP hay giai đoạn sau):

| # | Phân hệ | Hạng mục cần quyết định | Ghi chú tác động tới Workflow |
| :-: | :--- | :--- | :--- |
| 1 | Auth | Hỗ trợ **Google OAuth**? | Thêm nhánh OAuth callback vào `/login` và `/register` (vẫn qua `/onboarding` nếu lần đầu). |
| 2 | Onboarding & User | **Nhắc học theo khung giờ** & **bật/tắt email nhắc lịch học**? | Cần thêm Cronjob + Email service (SMTP / Resend) chạy theo múi giờ người dùng. |
| 3 | Courses & Documents | **Chỉ upload tài liệu riêng** (môn ngoài Đại số, Giải tích) để AI tự dựng cây kiến thức? | Tăng tải pipeline AI & cần màn hình preview/chỉnh sửa cây kiến thức trước khi chốt lộ trình. |
| 4 | Roadmap / Learn | **Khung hỏi đáp nhanh với AI** theo ngữ cảnh bài học? | Thêm giao diện chat panel + RAG query lọc theo `course_id` (`shared` + `private` của user). |
| 5 | Delay Handling | **Cronjob nhắc cuối ngày** cho bài quá hạn? | Bổ sung job chạy hàng đêm bên cạnh cơ chế kiểm tra khi mở app. |
| 6 | Delay Handling | Đếm **`reschedule_count`** và nhắc nhở khi dời quá nhiều lần? | Cần chốt ngưỡng cảnh báo (ví dụ `>= 3` lần) và hành động gợi ý đi kèm (chia nhỏ hoặc skip). |
| 7 | Final Checkpoint | Câu hỏi của bài `skipped`: **mặc định bao gồm** hay **cho user tùy chọn bật/tắt**? | Ảnh hưởng tới công thức **Readiness Score** và danh sách topic đưa vào lộ trình ôn tập mới sau Final Checkpoint. |
