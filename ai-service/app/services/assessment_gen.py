"""Assessment Generators: Micro-quiz (Screen 05), Chapter/Final Checkpoints, Diagnostic & Prior-Knowledge Parser."""

from __future__ import annotations

import hashlib
import json
import re
import uuid
from concurrent.futures import ThreadPoolExecutor
from typing import Dict, List, Set

from app.prompts.math_prompts import (
    SYSTEM_MATH_TUTOR,
    build_checkpoint_prompt,
    build_micro_quiz_prompt,
    build_parse_prior_knowledge_prompt,
)
from app.schemas.assessments import (
    CheckpointGenerateRequest,
    CheckpointGenerateResponse,
    MicroQuizGenerateRequest,
    MicroQuizGenerateResponse,
)
from app.schemas.common import QuestionCitation, QuestionWithAnswer
from app.schemas.diagnostic import (
    DiagnosticGenerateRequest,
    DiagnosticGenerateResponse,
    ParsePriorKnowledgeRequest,
    ParsePriorKnowledgeResponse,
    PriorKnowledgeMatch,
)
from app.services.llm_client import get_llm_client
from app.services.rag_retriever import format_chunks_for_prompt, search_rag_chunks


def _question_hash(prompt_latex: str, topic_id: str = "") -> str:
    norm = re.sub(r"\s+", " ", (prompt_latex or "").strip().lower())
    return hashlib.sha1(f"{topic_id}:{norm}".encode("utf-8")).hexdigest()[:12]


def _default_citation(chunks: list, topic_title: str) -> QuestionCitation:
    if chunks:
        c = chunks[0]
        return QuestionCitation(
            sourceLabel=f"{c.fileName}, trang {c.pageNumber}",
            fileName=c.fileName,
            pageNumber=c.pageNumber,
        )
    return QuestionCitation(
        sourceLabel=f"{topic_title} · Kiến thức chuẩn chương trình",
        fileName="ai-supplemented",
        pageNumber=None,
    )


def generate_micro_quiz(req: MicroQuizGenerateRequest) -> MicroQuizGenerateResponse:
    """Generates 3..5 micro-quiz questions calibrated to goalLevel with mandatory non-spoiling hintLaTeX."""
    chunks = search_rag_chunks(
        user_id=req.userId,
        course_id=req.courseId,
        base_course_id=req.baseCourseId,
        query=req.topicTitle,
        scopes=["shared", "private"],
        top_k=5,
    )
    rag_context = format_chunks_for_prompt(chunks, max_chars=4500)
    exclude_set: Set[str] = set(req.excludeQuestionHashes or [])
    default_cit = _default_citation(chunks, req.topicTitle)

    def _fallback() -> MicroQuizGenerateResponse:
        templates = [
            (
                "mcq",
                f"Trong chủ đề **{req.topicTitle}**, bước kiểm tra đầu tiên nào luôn cần thực hiện trước khi áp dụng định lý?",
                [
                    "Kiểm tra tập xác định và đầy đủ giả thiết của định lý",
                    "Bỏ qua điều kiện xác định để tính nhanh hơn",
                    "Thay trực tiếp giá trị biên mà không xét giới hạn",
                    "Chỉ cần kiểm tra kết quả bằng ước lượng cảm tính",
                ],
                "Hãy nhớ lại điều kiện áp dụng được nêu ngay trong phần Kiến thức chính.",
                "Kiểm tra tập xác định và đầy đủ giả thiết của định lý",
                f"Mọi định lý trong **{req.topicTitle}** chỉ có hiệu lực khi các giả thiết và miền xác định đều được thỏa mãn.",
            ),
            (
                "mcq",
                f"Với bài toán vận dụng mức `{req.goalLevel}` thuộc **{req.topicTitle}**, cách xử lý tối ưu khi gặp biểu thức phức tạp là gì?",
                [
                    "Tách biểu thức về các dạng chuẩn đã có công thức cơ bản",
                    "Đoán kết quả mà không cần biến đổi trung gian",
                    "Thay thế tương đương tùy ý trong mọi tổng và hiệu",
                    "Bỏ qua hệ số hằng số trong các bước trung gian",
                ],
                "Hãy nhìn vào các bước biến đổi trong Ví dụ minh họa của bài học.",
                "Tách biểu thức về các dạng chuẩn đã có công thức cơ bản",
                "Đưa bài toán về dạng chuẩn giúp áp dụng trực tiếp bảng công thức và hạn chế sai dấu.",
            ),
            (
                "true_false",
                f"Khi học **{req.topicTitle}**, việc kiểm tra lại điều kiện biên và dấu của biểu thức giúp tránh phần lớn lỗi sai trong bài thi.",
                ["Đúng", "Sai"],
                "Nhớ lại mục Các lỗi sai thường gặp trong bài học.",
                "Đúng",
                "Kiểm tra điều kiện biên và dấu là bước chốt quan trọng nhất khi hoàn thiện lời giải toán đại cương.",
            ),
            (
                "mcq",
                f"Khi ôn tập **{req.topicTitle}**, phương án nào phản ánh đúng phương pháp kiểm chứng kết quả?",
                [
                    "Thử lại kết quả với trường hợp đặc biệt hoặc lấy đạo hàm/thay ngược vào giả thiết",
                    "Không cần kiểm chứng nếu đã làm xong phép tính",
                    "Chỉ kiểm tra khi bài toán có chứa tham số",
                    "Luôn bỏ qua hằng số tích phân hoặc nghiệm tầm thường",
                ],
                "Nghĩ xem làm thế nào để kiểm tra nhanh một phép tính đạo hàm, tích phân hay nghiệm hệ phương trình.",
                "Thử lại kết quả với trường hợp đặc biệt hoặc lấy đạo hàm/thay ngược vào giả thiết",
                "Kiểm tra ngược bằng phép toán đối hoặc giá trị đặc biệt giúp phát hiện sai sót tính toán ngay lập tức.",
            ),
            (
                "fill_blank",
                f"Tính giá trị đạo hàm tại $x = 1$ của hàm số $f(x) = x^2 + 1$ (nhập một số nguyên).",
                None,
                "Áp dụng quy tắc $(x^n)' = n x^{n-1}$ rồi thay $x = 1$.",
                "2",
                "Ta có $f'(x) = 2x$, suy ra $f'(1) = 2$.",
            ),
        ]

        questions: List[QuestionWithAnswer] = []
        used_hashes: Set[str] = set(exclude_set)
        salt = 0
        for idx in range(req.questionCount):
            qtype, prompt_txt, opts, hint, ans, exp = templates[idx % len(templates)]
            qhash = _question_hash(prompt_txt, req.topicId)
            while qhash in used_hashes:
                salt += 1
                prompt_txt = f"[Biến thể {salt}] {prompt_txt}"
                qhash = _question_hash(prompt_txt, req.topicId)
            used_hashes.add(qhash)
            questions.append(
                QuestionWithAnswer(
                    id=str(uuid.uuid4()),
                    questionHash=qhash,
                    topicId=req.topicId,
                    type=qtype,
                    promptLaTeX=prompt_txt,
                    optionsLaTeX=opts,
                    hintLaTeX=hint,
                    correctAnswerLaTeX=ans,
                    explanationLaTeX=exp,
                    sourceCitation=default_cit,
                )
            )
        return MicroQuizGenerateResponse(questions=questions, aiGenerated=True)

    prompt = build_micro_quiz_prompt(
        topic_title=req.topicTitle,
        goal_level=req.goalLevel,
        question_count=req.questionCount,
        rag_context=rag_context,
        exclude_hashes=req.excludeQuestionHashes,
    )
    res = get_llm_client().generate_structured(
        prompt=prompt,
        response_model=MicroQuizGenerateResponse,
        system_instruction=SYSTEM_MATH_TUTOR,
        temperature=0.3,
        fallback_fn=_fallback,
    )

    # Post-process: enforce IDs, hashes, non-empty hintLaTeX, topicId, and exclude duplicates
    cleaned: List[QuestionWithAnswer] = []
    for q in res.questions:
        if not q.id:
            q.id = str(uuid.uuid4())
        q.topicId = req.topicId
        q.questionHash = q.questionHash or _question_hash(q.promptLaTeX, req.topicId)
        if q.questionHash in exclude_set:
            continue
        if not q.hintLaTeX:
            q.hintLaTeX = "Hãy xem lại khung Công thức trọng tâm và Ví dụ minh họa của chủ đề này."
        if q.sourceCitation is None:
            q.sourceCitation = default_cit
        cleaned.append(q)

    # Top up from fallback if LLM returned fewer questions than requested
    if len(cleaned) < req.questionCount:
        fb = _fallback()
        for q in fb.questions:
            if len(cleaned) >= req.questionCount:
                break
            if q.questionHash not in {c.questionHash for c in cleaned}:
                cleaned.append(q)

    return MicroQuizGenerateResponse(questions=cleaned[: req.questionCount], aiGenerated=True)


def generate_checkpoint(req: CheckpointGenerateRequest) -> CheckpointGenerateResponse:
    """Generates weighted Chapter (10-20q) or Final Checkpoint questions with strict topicId & citation mapping."""
    is_final = req.checkpointType == "final"

    # Build eligible topic pool honoring includeSkippedTopics & prioritizing isExamFocus
    weighted_pool: List[tuple[str, str, str, float]] = []
    for cw in req.chapterWeights:
        eligible_topics = [
            t for t in cw.topics if req.includeSkippedTopics or not t.isSkipped
        ]
        if not eligible_topics:
            eligible_topics = list(cw.topics)
        if not eligible_topics:
            continue
        for t in eligible_topics:
            boost = 1.4 if t.isExamFocus else 1.0
            weighted_pool.append((cw.chapterId, t.topicId, t.title, cw.weight * boost))

    if not weighted_pool:
        raise ValueError("chapterWeights không chứa topic hợp lệ nào để sinh đề Checkpoint.")

    # Allocate question counts proportionally to chapter weights
    total_w = sum(item[3] for item in weighted_pool)
    allocations: List[tuple[str, str, str]] = []
    for ch_id, t_id, t_title, w in weighted_pool:
        n = max(1, round((w / total_w) * req.questionCount))
        for _ in range(n):
            allocations.append((ch_id, t_id, t_title))
    # Trim or cycle to hit exact questionCount
    while len(allocations) < req.questionCount:
        ch_id, t_id, t_title, _ = weighted_pool[len(allocations) % len(weighted_pool)]
        allocations.append((ch_id, t_id, t_title))
    allocations = allocations[: req.questionCount]

    # Retrieve RAG snippets for top topics
    query_terms = " ; ".join({t[2] for t in allocations[:6]})
    chunks = search_rag_chunks(
        user_id=req.userId,
        course_id=req.courseId,
        base_course_id=req.baseCourseId,
        query=query_terms,
        scopes=["shared", "private"],
        top_k=8,
    )
    rag_context = format_chunks_for_prompt(chunks, max_chars=6000)

    def _fallback() -> CheckpointGenerateResponse:
        questions: List[QuestionWithAnswer] = []
        for idx, (ch_id, t_id, t_title) in enumerate(allocations, start=1):
            cit = _default_citation(chunks, t_title)
            questions.append(
                QuestionWithAnswer(
                    id=str(uuid.uuid4()),
                    questionHash=_question_hash(f"cp-{idx}-{t_title}", t_id),
                    chapterId=ch_id,
                    topicId=t_id,
                    type="mcq",
                    promptLaTeX=f"[Câu {idx}] Kiểm tra tổng hợp **{t_title}**: Khẳng định nào sau đây là chính xác theo giáo trình?",
                    optionsLaTeX=[
                        f"Áp dụng đúng định nghĩa và điều kiện chuẩn của {t_title}",
                        "Bỏ qua điều kiện tồn tại khi biến đổi biểu thức",
                        "Đảo ngược chiều dấu bất đẳng thức mà không xét dấu hệ số",
                        "Không cần kiểm tra giả thiết liên tục hay khả vi",
                    ],
                    hintLaTeX=None if is_final else f"Ôn lại công thức cốt lõi của chủ đề {t_title}.",
                    correctAnswerLaTeX=f"Áp dụng đúng định nghĩa và điều kiện chuẩn của {t_title}",
                    explanationLaTeX=f"Câu hỏi kiểm tra trực tiếp kiến thức trọng tâm của **{t_title}**.",
                    sourceCitation=cit,
                )
            )
        return CheckpointGenerateResponse(questions=questions, aiGenerated=True)

    prompt = build_checkpoint_prompt(
        checkpoint_type=req.checkpointType,
        chapter_weights_json=json.dumps([cw.model_dump() for cw in req.chapterWeights], ensure_ascii=False),
        goal_level=req.goalLevel,
        question_count=req.questionCount,
        include_skipped=req.includeSkippedTopics,
        rag_context=rag_context,
    )
    res = get_llm_client().generate_structured(
        prompt=prompt,
        response_model=CheckpointGenerateResponse,
        system_instruction=SYSTEM_MATH_TUTOR,
        temperature=0.25,
        fallback_fn=_fallback,
    )

    valid_topic_to_ch: Dict[str, str] = {t_id: ch_id for ch_id, t_id, _, _ in weighted_pool}
    for idx, q in enumerate(res.questions):
        if not q.id:
            q.id = str(uuid.uuid4())
        if not q.topicId or q.topicId not in valid_topic_to_ch:
            ch_id, t_id, _ = allocations[idx % len(allocations)]
            q.topicId = t_id
            q.chapterId = ch_id
        elif not q.chapterId:
            q.chapterId = valid_topic_to_ch[q.topicId]
        if is_final:
            q.hintLaTeX = None
        if q.sourceCitation is None:
            q.sourceCitation = _default_citation(chunks, q.topicId)

    cleaned: List[QuestionWithAnswer] = list(res.questions)
    if len(cleaned) < req.questionCount:
        fb = _fallback()
        for q in fb.questions:
            if len(cleaned) >= req.questionCount:
                break
            cleaned.append(q)

    return CheckpointGenerateResponse(questions=cleaned[: req.questionCount], aiGenerated=True)


def parse_prior_knowledge(req: ParsePriorKnowledgeRequest) -> ParsePriorKnowledgeResponse:
    """Maps a student's free-form prior knowledge note to syllabus topic IDs."""
    chapters = req.syllabusTree.get("chapters") or []
    flat_topics: List[Dict[str, str]] = []
    for ch in chapters:
        ch_title = str(ch.get("title") or "")
        for t in ch.get("topics") or []:
            flat_topics.append(
                {
                    "topicId": str(t.get("id") or t.get("code") or ""),
                    "code": str(t.get("code") or ""),
                    "title": str(t.get("title") or ""),
                    "chapterTitle": ch_title,
                }
            )

    def _fallback() -> ParsePriorKnowledgeResponse:
        note_lower = req.priorKnowledgeNote.lower()
        matches: List[PriorKnowledgeMatch] = []
        for item in flat_topics:
            title_words = [w for w in re.findall(r"[a-zA-ZÀ-ỹ0-9]+", item["title"].lower()) if len(w) >= 3]
            hits = [w for w in title_words if w in note_lower]
            ch_match = item["chapterTitle"].lower() in note_lower if item["chapterTitle"] else False
            code_match = bool(item["code"]) and (f"chương {item['code'].split('.')[0]}" in note_lower or item["code"] in note_lower)
            if len(hits) >= 2 or ch_match or code_match or (len(hits) == 1 and len(hits[0]) >= 5):
                conf = min(0.95, 0.65 + 0.1 * len(hits) + (0.15 if ch_match or code_match else 0.0))
                matches.append(
                    PriorKnowledgeMatch(
                        topicId=item["topicId"],
                        confidence=round(conf, 2),
                        matchedPhrase=", ".join(hits[:3]) if hits else item["chapterTitle"],
                    )
                )
        return ParsePriorKnowledgeResponse(
            suggestedTopicIds=[m.topicId for m in matches],
            matches=matches,
        )

    syllabus_summary = "\n".join(
        f"- topicId={t['topicId']} | code={t['code']} | {t['chapterTitle']} > {t['title']}"
        for t in flat_topics
    )
    prompt = build_parse_prior_knowledge_prompt(req.priorKnowledgeNote, syllabus_summary)
    return get_llm_client().generate_structured(
        prompt=prompt,
        response_model=ParsePriorKnowledgeResponse,
        system_instruction=SYSTEM_MATH_TUTOR,
        temperature=0.1,
        fallback_fn=_fallback,
    )


def generate_diagnostic(req: DiagnosticGenerateRequest) -> DiagnosticGenerateResponse:
    """Generates targeted short diagnostic questions for topics the user self-reported as known."""

    def _gen_for_topic(topic):
        mq = generate_micro_quiz(
            MicroQuizGenerateRequest(
                userId=req.userId,
                courseId=req.courseId,
                baseCourseId=req.baseCourseId,
                topicId=topic.topicId,
                topicTitle=topic.title,
                goalLevel=req.goalLevel,
                questionCount=3,
            )
        )
        picked = mq.questions[: req.questionsPerTopic]
        for q in picked:
            q.topicId = topic.topicId
            if topic.sourceRefs and (q.sourceCitation is None or q.sourceCitation.fileName == "ai-supplemented"):
                ref = topic.sourceRefs[0]
                q.sourceCitation = QuestionCitation(
                    sourceLabel=ref.sourceLabel or f"{ref.fileName}, trang {ref.pageNumber or 1}",
                    fileName=ref.fileName,
                    pageNumber=ref.pageNumber,
                )
        return picked

    questions: List[QuestionWithAnswer] = []
    if len(req.knownTopics) <= 1:
        for topic in req.knownTopics:
            questions.extend(_gen_for_topic(topic))
    else:
        max_workers = min(4, len(req.knownTopics))
        with ThreadPoolExecutor(max_workers=max_workers) as pool:
            for batch in pool.map(_gen_for_topic, req.knownTopics):
                questions.extend(batch)
    return DiagnosticGenerateResponse(questions=questions, aiGenerated=True)
