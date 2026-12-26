"""Content Generation Services: Topic Summary (Screen 04) & Topic Q&A with Off-Topic Guardrail."""

from __future__ import annotations

from typing import List

from app.prompts.math_prompts import (
    SYSTEM_MATH_TUTOR,
    build_topic_qa_prompt,
    build_topic_summary_prompt,
)
from app.schemas.common import Citation, WorkedExample
from app.schemas.content import (
    TopicQARequest,
    TopicQAResponse,
    TopicSummaryRequest,
    TopicSummaryResponse,
)
from app.schemas.rag import RagChunkItem
from app.services.llm_client import get_llm_client
from app.services.rag_retriever import format_chunks_for_prompt, search_rag_chunks

_OFF_TOPIC_PATTERNS = [
    "thời tiết",
    "bóng đá",
    "nấu ăn",
    "chứng khoán",
    "xổ số",
    "tình yêu",
    "phim ảnh",
    "ca sĩ",
    "du lịch",
    "weather",
    "football",
    "recipe",
    "crypto",
    "bitcoin",
]


def _chunks_to_citations(chunks: List[RagChunkItem], fallback_refs: list) -> List[Citation]:
    citations: List[Citation] = []
    seen = set()
    for ch in chunks[:4]:
        key = (ch.fileName, ch.pageNumber, ch.scope)
        if key in seen:
            continue
        seen.add(key)
        citations.append(
            Citation(
                sourceType="pdf",
                sourceLabel=f"{ch.fileName}, trang {ch.pageNumber}",
                fileName=ch.fileName,
                pageNumber=ch.pageNumber,
                scope=ch.scope,
                excerpt=ch.contentMarkdownLaTeX[:220].replace("\n", " ").strip(),
            )
        )

    if not citations and fallback_refs:
        for ref in fallback_refs[:3]:
            citations.append(
                Citation(
                    sourceType=ref.sourceType or "pdf",
                    sourceLabel=ref.sourceLabel or f"{ref.fileName}, trang {ref.pageNumber or 1}",
                    fileName=ref.fileName,
                    pageNumber=ref.pageNumber,
                    scope=ref.scope,
                    excerpt=ref.excerpt or f"Tài liệu tham chiếu cho bài học.",
                )
            )

    if not citations:
        citations.append(
            Citation(
                sourceType="ai_supplemented",
                sourceLabel="Kiến thức bổ sung chuẩn chương trình (AI-generated)",
                fileName="ai-supplemented",
                pageNumber=None,
                scope="shared",
                excerpt="Tổng hợp theo chuẩn chương trình Toán đại cương HUST.",
            )
        )
    return citations


def generate_topic_summary(req: TopicSummaryRequest) -> TopicSummaryResponse:
    """Hybrid RAG topic summary with formulas, worked examples, common mistakes, and citations."""
    chunks = search_rag_chunks(
        user_id=req.userId,
        course_id=req.courseId,
        base_course_id=req.baseCourseId,
        query=req.topicTitle,
        scopes=["shared", "private"],
        top_k=6,
    )
    rag_context = format_chunks_for_prompt(chunks)

    def _fallback() -> TopicSummaryResponse:
        excerpt_snippet = (
            f"\n\n**Trích dẫn tài liệu liên quan:** {chunks[0].contentMarkdownLaTeX[:350].strip()}"
            if chunks
            else ""
        )
        gap_snippet = (
            f"\n\n> **Trọng tâm cần bù hổng:** {req.diagnosticGapNote}"
            if req.diagnosticGapNote
            else ""
        )
        return TopicSummaryResponse(
            summaryMarkdownLaTeX=(
                f"Chủ đề **{req.topicTitle}** là đơn vị kiến thức trọng tâm trong chương trình Toán đại cương "
                f"(mục tiêu `{req.goalLevel}`). Sinh viên cần nắm chắc định nghĩa chuẩn, điều kiện áp dụng các "
                f"định lý và rèn luyện biến đổi tương đương cẩn thận.{gap_snippet}{excerpt_snippet}"
            ),
            keyFormulasLaTeX=[
                r"\lim_{x \to x_0} f(x) = L",
                r"f'(x_0) = \lim_{h \to 0} \frac{f(x_0 + h) - f(x_0)}{h}",
            ],
            workedExamples=[
                WorkedExample(
                    problemLaTeX=f"Áp dụng lý thuyết **{req.topicTitle}** để giải bài toán mẫu chuẩn đề cương.",
                    stepsLaTeX=[
                        "Bước 1: Kiểm tra tập xác định và các giả thiết của định lý áp dụng.",
                        "Bước 2: Biến đổi biểu thức về dạng chuẩn theo công thức trọng tâm.",
                        "Bước 3: Đối chiếu điều kiện và kết luận kết quả cuối cùng.",
                    ],
                    finalAnswerLaTeX="Kết quả đã được kiểm chứng theo điều kiện bài toán.",
                )
            ],
            commonMistakesLaTeX=[
                "Quên kiểm tra điều kiện xác định hoặc điều kiện áp dụng định lý trước khi biến đổi.",
                "Nhầm dấu khi lấy đạo hàm, đổi cận tích phân hoặc chuyển vế hệ phương trình.",
            ],
            citations=_chunks_to_citations(chunks, req.sourceRefs),
            aiGenerated=True,
        )

    prompt = build_topic_summary_prompt(
        topic_title=req.topicTitle,
        learner_type=req.learnerType,
        goal_level=req.goalLevel,
        rag_context=rag_context,
        diagnostic_gap_note=req.diagnosticGapNote,
    )
    result = get_llm_client().generate_structured(
        prompt=prompt,
        response_model=TopicSummaryResponse,
        system_instruction=SYSTEM_MATH_TUTOR,
        temperature=0.2,
        fallback_fn=_fallback,
    )
    if not result.citations:
        result.citations = _chunks_to_citations(chunks, req.sourceRefs)
    result.aiGenerated = True
    return result


def answer_topic_qa(req: TopicQARequest) -> TopicQAResponse:
    """Contextual Q&A strictly grounded in course RAG chunks with off-topic guardrail."""
    q_lower = req.question.lower().strip()
    if any(pat in q_lower for pat in _OFF_TOPIC_PATTERNS):
        return TopicQAResponse(
            answerMarkdownLaTeX=(
                f"Câu hỏi này nằm ngoài phạm vi chủ đề **{req.topicTitle}**. "
                "Bạn hãy đặt câu hỏi liên quan trực tiếp đến định nghĩa, công thức hoặc bài tập của bài học hiện tại nhé!"
            ),
            citations=[],
            isOffTopic=True,
            aiGenerated=True,
        )

    chunks = search_rag_chunks(
        user_id=req.userId,
        course_id=req.courseId,
        base_course_id=req.baseCourseId,
        query=f"{req.topicTitle} {req.question}",
        scopes=["shared", "private"],
        top_k=5,
    )
    rag_context = format_chunks_for_prompt(chunks, max_chars=5000)

    def _fallback() -> TopicQAResponse:
        cits = _chunks_to_citations(chunks, [])
        ref_note = (
            f" Theo tài liệu ({cits[0].sourceLabel}): {chunks[0].contentMarkdownLaTeX[:240].strip()}..."
            if chunks
            else ""
        )
        return TopicQAResponse(
            answerMarkdownLaTeX=(
                f"Trong phạm vi chủ đề **{req.topicTitle}**, để xử lý câu hỏi *\"{req.question}\"*, "
                f"bạn hãy bắt đầu từ định nghĩa chuẩn, kiểm tra điều kiện áp dụng rồi biến đổi từng bước theo "
                f"các công thức trong khung Công thức trọng tâm.{ref_note}"
            ),
            citations=cits,
            isOffTopic=False,
            aiGenerated=True,
        )

    prompt = build_topic_qa_prompt(
        topic_title=req.topicTitle,
        question=req.question,
        chat_history=[t.model_dump() for t in req.chatHistory],
        rag_context=rag_context,
    )
    result = get_llm_client().generate_structured(
        prompt=prompt,
        response_model=TopicQAResponse,
        system_instruction=SYSTEM_MATH_TUTOR,
        temperature=0.2,
        fallback_fn=_fallback,
    )
    if not result.isOffTopic and not result.citations:
        result.citations = _chunks_to_citations(chunks, [])
    result.aiGenerated = True
    return result
