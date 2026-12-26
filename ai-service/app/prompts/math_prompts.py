"""System prompts and builders enforcing Vietnamese academic clarity and KaTeX-safe LaTeX."""

from typing import Any, Dict, List, Optional

KATEX_RULES = """
QUY TẮC BẮT BUỘC VỀ ĐỊNH DẠNG TOÁN HỌC (KaTeX-safe):
1. Viết toàn bộ giải thích bằng tiếng Việt chuẩn mực giáo trình Toán đại cương Đại học Bách Khoa Hà Nội (HUST).
2. Mọi công thức toán inline bọc trong `$ ... $`; công thức đứng riêng bọc trong `$$ ... $$`.
3. CHỈ dùng lệnh LaTeX tương thích KaTeX (`\\frac`, `\\sqrt`, `\\lim`, `\\int`, `\\sum`, `\\partial`, `\\begin{pmatrix}...\\end{pmatrix}`, `\\begin{cases}...\\end{cases}`, `\\mathbb{R}`, `\\iff`, `\\implies`, `\\le`, `\\ge`, `\\ne`, `\\sim`, `\\infty`).
4. KHÔNG dùng lệnh LaTeX không chuẩn hoặc macro tự định nghĩa; mọi dấu ngoặc nhọn `{}` phải đóng mở cân đối.
5. Trong mảng `keyFormulasLaTeX`, trả về biểu thức LaTeX thuần (KHÔNG bọc thêm `$` ở hai đầu).
6. Trong JSON, thoát đúng dấu gạch chéo ngược (`\\\\frac`, `\\\\sin`, ...).
""".strip()

SYSTEM_MATH_TUTOR = f"""Bạn là trợ lý học tập Toán đại cương (Giải tích 1, Đại số tuyến tính, Giải tích 2) của nền tảng MiuLearn dành cho sinh viên Đại học Bách Khoa Hà Nội.
Mục tiêu của bạn là giúp sinh viên hiểu bản chất nhanh, nắm công thức trọng tâm, làm được ví dụ từng bước và kiểm tra đúng lỗ hổng kiến thức.
{KATEX_RULES}
Luôn tuân thủ tuyệt đối JSON schema được yêu cầu, không thêm văn bản ngoài JSON."""


def build_topic_summary_prompt(
    topic_title: str,
    learner_type: str,
    goal_level: str,
    rag_context: str,
    diagnostic_gap_note: Optional[str] = None,
) -> str:
    gap_section = (
        f"\n- Ghi chú lỗ hổng từ kiểm tra đầu vào (cần nhấn mạnh khắc phục): {diagnostic_gap_note}"
        if diagnostic_gap_note
        else ""
    )
    return f"""Hãy tổng hợp bài học ngắn gọn, súc tích và chuẩn xác cho chủ đề: "{topic_title}".
Thông tin người học:
- Đối tượng: {learner_type}
- Mục tiêu điểm: {goal_level} (pass = qua môn trọng tâm cơ bản, good = khá đầy đủ kỹ thuật, excellent = giỏi gồm cả bài nâng cao/bẫy đề thi){gap_section}

Yêu cầu bắt buộc:
1. `summaryMarkdownLaTeX`: Tóm tắt kiến thức cốt lõi (định nghĩa, định lý, điều kiện áp dụng) rõ ràng, dùng Markdown + LaTeX (`$...$`).
2. `keyFormulasLaTeX`: 2–5 công thức quan trọng nhất (LaTeX thuần, KHÔNG bọc `$`).
3. `workedExamples`: 1–2 ví dụ minh họa điển hình, mỗi ví dụ gồm `problemLaTeX`, `stepsLaTeX` (từng bước giải rõ ràng), `finalAnswerLaTeX`.
4. `commonMistakesLaTeX`: 1–3 lỗi sai sinh viên hay mắc khi làm bài thi.
5. `citations`: Trích dẫn chính xác tên tài liệu, số trang và đoạn trích từ ngữ cảnh bên dưới (nếu tự bổ sung kiến thức chuẩn, đặt `sourceType: "ai_supplemented"` và `pageNumber: null`).

Ngữ cảnh tài liệu trích xuất (RAG):
{rag_context or "(Chưa có chunk tài liệu cụ thể — hãy biên soạn theo chuẩn giáo trình Toán đại cương HUST và ghi nguồn ai_supplemented.)"}"""


def build_micro_quiz_prompt(
    topic_title: str,
    goal_level: str,
    question_count: int,
    rag_context: str,
    exclude_hashes: Optional[List[str]] = None,
) -> str:
    exclude_note = (
        f"\n- KHÔNG lặp lại các câu hỏi đã xuất hiện (hashes: {', '.join(exclude_hashes[:15])})."
        if exclude_hashes
        else ""
    )
    return f"""Hãy sinh đúng {question_count} câu hỏi Kiểm tra nhanh (Micro-quiz) cho chủ đề: "{topic_title}".
Yêu cầu:
- Độ sâu phù hợp mục tiêu `{goal_level}` (pass: nhận biết/vận dụng cơ bản; good: vận dụng chuẩn đề cương HUST; excellent: vận dụng cao/bẫy điều kiện).
- Trộn hợp lý các dạng: đa số `mcq` (4 đáp án `optionsLaTeX`), có thể kèm 1 câu `true_false` (`["Đúng", "Sai"]`) hoặc `fill_blank`.
- BẮT BUỘC sinh `hintLaTeX` cho MỌI câu: gợi ý hướng tư duy/công thức áp dụng nhưng TUYỆT ĐỐI KHÔNG lộ đáp án đúng.
- BẮT BUỘC kiểm tra toán học kỹ lưỡng để `correctAnswerLaTeX` chính xác 100% và khớp đúng 1 phần tử trong `optionsLaTeX` (nếu là `mcq`/`true_false`).
- Kèm `explanationLaTeX` giải thích từng bước và `sourceCitation` (`sourceLabel`, `fileName`, `pageNumber`).{exclude_note}

Ngữ cảnh tài liệu:
{rag_context or "(Biên soạn theo chuẩn chương trình Toán đại cương HUST.)"}"""


def build_checkpoint_prompt(
    checkpoint_type: str,
    chapter_weights_json: str,
    goal_level: str,
    question_count: int,
    include_skipped: bool,
    rag_context: str,
) -> str:
    mode_desc = (
        "Final Checkpoint (giả lập đề thi thật, TẮT hintLaTeX = null, phân bổ theo đúng tỷ trọng chương, ưu tiên các topic isExamFocus=true)"
        if checkpoint_type == "final"
        else "Chapter Checkpoint (tổng hợp kiến thức chương, có thể kèm hintLaTeX ngắn gọn)"
    )
    return f"""Hãy sinh đề kiểm tra gồm đúng {question_count} câu hỏi cho chế độ: {mode_desc}.
- Mục tiêu điểm: {goal_level}
- Bao gồm topic đã skipped: {include_skipped}
- Danh sách chương & tỷ trọng & topicId bắt buộc ánh xạ chính xác:
{chapter_weights_json}

Yêu cầu bắt buộc:
1. Mỗi câu hỏi PHẢI gắn chính xác `chapterId` và `topicId` lấy từ danh sách trên.
2. Toàn bộ biểu thức toán học dùng LaTeX chuẩn KaTeX.
3. Với Final Checkpoint: đặt `hintLaTeX: null`.
4. Mỗi câu bắt buộc có `correctAnswerLaTeX`, `explanationLaTeX`, và `sourceCitation` (`sourceLabel`, `fileName`, `pageNumber`).

Ngữ cảnh tài liệu:
{rag_context or "(Biên soạn theo chuẩn đề cương Toán đại cương HUST.)"}"""


def build_syllabus_merge_prompt(
    base_tree_json: str,
    private_docs_json: str,
    private_chunks_context: str,
) -> str:
    return f"""Bạn là AI Merger hợp nhất tài liệu học tập cá nhân vào cây kiến thức chuẩn (Base Syllabus Tree).

Base Syllabus Tree hiện tại:
{base_tree_json}

Danh sách tài liệu cá nhân của sinh viên:
{private_docs_json}

Nội dung trích xuất từ tài liệu cá nhân:
{private_chunks_context}

Quy tắc hợp nhất bắt buộc:
1. Kiến thức TRÙNG với topic sẵn có -> giữ nguyên `id` và `code` topic đó, thêm phần tử vào `sourceRefs` (`fileName`, `pageNumber`, `scope: "private"`, `sourceLabel`). Tăng `enrichedTopicsCount`.
2. Kiến thức MỚI chưa có trong Base Tree -> tạo topic mới (id duy nhất dạng `priv-<ch>.<idx>`), chèn vào chương phù hợp, ước tính `estimatedMinutes` (25-60 phút) và gắn `prerequisites` hợp lý. Tăng `newTopicsCount`.
3. Nếu có tài liệu vai trò `exam_outline` -> đặt `isExamFocus: true` cho các topic xuất hiện trong đề cương/đề thi, liệt kê ID vào `examFocusTopicIds`, và đề xuất các topic hoàn toàn ngoài phạm vi thi vào `suggestedHiddenTopicIds`.
4. Trả về `mergedSyllabusTree` giữ nguyên cấu trúc `{{"chapters": [...]}}` và `diffSummary`."""


def build_syllabus_from_scratch_prompt(
    course_title: str,
    private_docs_json: str,
    private_chunks_context: str,
) -> str:
    return f"""Hãy phân tích mục lục và nội dung tài liệu sau để dựng cây kiến thức (Syllabus Tree) hoàn chỉnh cho môn học "{course_title}".
Tài liệu nguồn:
{private_docs_json}

Nội dung trích xuất theo trang:
{private_chunks_context}

Yêu cầu:
- Chia thành các chương (`chapters`) theo đúng trình tự logic, mỗi chương gồm 2–6 chủ đề (`topics`).
- Mỗi topic có `id`, `code`, `title`, `estimatedMinutes` (25–60), `prerequisites` (danh sách topic id học trước), `isExamFocus`, `sourcePages`, `sourceRefs`.
- Bảo đảm quan hệ tiên quyết là DAG (không có chu trình)."""


def build_topic_qa_prompt(
    topic_title: str,
    question: str,
    chat_history: List[Dict[str, Any]],
    rag_context: str,
) -> str:
    history_text = "\n".join(
        f"- {turn.get('role', 'user')}: {turn.get('content', '')}"
        for turn in chat_history[-6:]
    )
    return f"""Sinh viên đang học chủ đề: "{topic_title}".
Lịch sử hội thoại gần đây:
{history_text or "(Chưa có)"}

Câu hỏi mới của sinh viên: "{question}"

Ngữ cảnh tài liệu (RAG):
{rag_context or "(Không có đoạn trích trực tiếp)"}

Yêu cầu:
- Nếu câu hỏi KHÔNG liên quan đến toán học / chủ đề "{topic_title}" (vd thời tiết, giải trí, lập trình không liên quan, đời sống) -> đặt `isOffTopic: true` và lịch sự nhắc sinh viên quay lại nội dung bài học.
- Nếu liên quan -> đặt `isOffTopic: false`, giải thích ngắn gọn dễ hiểu bằng Markdown + LaTeX (`$...$`), và đính kèm `citations` chính xác từ ngữ cảnh."""


def build_classify_role_prompt(file_name: str, sample_text: str) -> str:
    return f"""Hãy phân loại vai trò của tài liệu học tập đại học sau đây:
- Tên file: {file_name}
- Trích đoạn trang đầu:
{sample_text[:2500]}

Chọn 1 trong 3 nhãn `detectedRole`:
- `syllabus_json`: file JSON chứa cấu trúc cây chương/chủ đề.
- `exam_outline`: đề cương ôn thi, đề thi giữa kỳ/cuối kỳ cũ, ma trận đề thi, danh sách câu hỏi trọng tâm thi.
- `supplementary`: slide bài giảng, giáo trình, lý thuyết, bài tập minh họa bổ sung.

Trả về `detectedRole`, `confidence` (0..1) và `reason` ngắn gọn bằng tiếng Việt."""


def build_parse_prior_knowledge_prompt(note: str, syllabus_summary: str) -> str:
    return f"""Phân tích đoạn chia sẻ kiến thức đã học của sinh viên để đối chiếu với các chủ đề trong cây kiến thức.
Ghi chú của sinh viên: "{note}"

Danh sách các chủ đề trong môn học:
{syllabus_summary}

Trả về:
- `suggestedTopicIds`: danh sách `topicId` mà sinh viên đã đề cập là đã học/nắm được.
- `matches`: danh sách `{{topicId, confidence (0..1), matchedPhrase}}`. Chỉ chọn những topic thực sự khớp."""
