"""AI Merger (`POST /ai/syllabus/merge`) & Syllabus Builder (`POST /ai/syllabus/build-from-scratch`)."""

from __future__ import annotations

import copy
import json
import re
from typing import Any, Dict, List, Set

from app.prompts.math_prompts import (
    SYSTEM_MATH_TUTOR,
    build_syllabus_from_scratch_prompt,
    build_syllabus_merge_prompt,
)
from app.schemas.syllabus import (
    BuildFromScratchRequest,
    BuildFromScratchResponse,
    StrictBuildFromScratchLLMOutput,
    StrictSyllabusMergeLLMOutput,
    SyllabusDiffSummary,
    SyllabusMergeRequest,
    SyllabusMergeResponse,
)
from app.services.llm_client import get_llm_client
from app.services.vector_store import RetrievedChunk, get_vector_store


def _tokenize(text: str) -> Set[str]:
    return {w for w in re.findall(r"[a-zA-ZÀ-ỹ0-9]+", (text or "").lower()) if len(w) >= 3}


def _deterministic_merge(
    req: SyllabusMergeRequest,
    private_chunks: List[RetrievedChunk],
) -> SyllabusMergeResponse:
    """Deterministic fallback merger when LLM API key is not configured."""
    tree = copy.deepcopy(req.baseSyllabusTree or {"chapters": []})
    chapters = tree.get("chapters") or []
    docs = req.privateDocuments or []
    exam_doc_names = {d.fileName for d in docs if d.fileRole == "exam_outline"}

    enriched_count = 0
    new_topics_count = 0
    exam_focus_ids: List[str] = []
    suggested_hidden_ids: List[str] = []

    chunk_text_by_file: Dict[str, List[RetrievedChunk]] = {}
    for ch in private_chunks:
        chunk_text_by_file.setdefault(ch.file_name, []).append(ch)

    matched_files: Set[str] = set()

    for ch in chapters:
        for topic in ch.get("topics") or []:
            topic_id = str(topic.get("id") or topic.get("code") or "")
            topic_tokens = _tokenize(topic.get("title", ""))
            source_refs = list(topic.get("sourceRefs") or [])
            added_ref = False

            for doc in docs:
                doc_chunks = chunk_text_by_file.get(doc.fileName, [])
                best_page = 1
                overlap_score = 0
                for c in doc_chunks:
                    ov = len(topic_tokens & _tokenize(c.content))
                    if ov > overlap_score:
                        overlap_score = ov
                        best_page = c.page_number

                if overlap_score >= 2 or (not doc_chunks and not added_ref and doc.fileRole != "exam_outline"):
                    ref_label = f"{doc.fileName}, trang {best_page}"
                    if not any(r.get("fileName") == doc.fileName and r.get("pageNumber") == best_page for r in source_refs):
                        source_refs.append(
                            {
                                "sourceType": "pdf",
                                "sourceLabel": ref_label,
                                "fileName": doc.fileName,
                                "pageNumber": best_page,
                                "scope": "private",
                            }
                        )
                        added_ref = True
                        matched_files.add(doc.fileName)

                if doc.fileName in exam_doc_names and overlap_score >= 1:
                    topic["isExamFocus"] = True
                    if topic_id and topic_id not in exam_focus_ids:
                        exam_focus_ids.append(topic_id)

            if added_ref:
                topic["sourceRefs"] = source_refs
                enriched_count += 1

    # If exam_outline docs were provided, ensure at least 1 topic is flagged & flag unmatched low-priority ones
    if exam_doc_names and chapters:
        if not exam_focus_ids:
            for ch in chapters:
                for t in ch.get("topics") or []:
                    if t.get("isExamFocus") and t.get("id"):
                        exam_focus_ids.append(str(t["id"]))
            if not exam_focus_ids and chapters[0].get("topics"):
                first_t = chapters[0]["topics"][0]
                first_t["isExamFocus"] = True
                if first_t.get("id"):
                    exam_focus_ids.append(str(first_t["id"]))

    # If a supplementary private doc didn't match any existing topic strongly, append a new topic in the last chapter
    if chapters:
        for idx, doc in enumerate(docs, start=1):
            if doc.fileRole == "supplementary" and doc.fileName not in matched_files:
                last_ch = chapters[-1]
                existing_topics = last_ch.setdefault("topics", [])
                ch_code = str(last_ch.get("code") or len(chapters))
                new_code = f"{ch_code}.{len(existing_topics) + 1}"
                new_id = f"priv-{new_code}"
                prereqs = [existing_topics[-1]["id"]] if existing_topics and existing_topics[-1].get("id") else []
                existing_topics.append(
                    {
                        "id": new_id,
                        "code": new_code,
                        "title": f"Chuyên đề bổ sung từ {doc.fileName}",
                        "estimatedMinutes": 35,
                        "prerequisites": prereqs,
                        "sourcePages": [1],
                        "isExamFocus": False,
                        "sourceRefs": [
                            {
                                "sourceLabel": f"{doc.fileName}, trang 1",
                                "fileName": doc.fileName,
                                "pageNumber": 1,
                                "scope": "private",
                            }
                        ],
                    }
                )
                last_ch["totalEstimatedMinutes"] = sum(int(t.get("estimatedMinutes", 35)) for t in existing_topics)
                new_topics_count += 1

    return SyllabusMergeResponse(
        mergedSyllabusTree=tree,
        diffSummary=SyllabusDiffSummary(
            enrichedTopicsCount=enriched_count,
            newTopicsCount=new_topics_count,
            examFocusTopicIds=exam_focus_ids,
            suggestedHiddenTopicIds=suggested_hidden_ids,
        ),
        aiGenerated=True,
    )


def merge_syllabus(req: SyllabusMergeRequest) -> SyllabusMergeResponse:
    """Merges private user documents into Base Syllabus Tree via Gemini Structured JSON (with deterministic fallback)."""
    doc_ids = [d.id for d in req.privateDocuments if d.id]
    private_chunks = get_vector_store().get_private_chunks(
        user_id=req.userId,
        course_id=req.courseId,
        document_ids=doc_ids or None,
        limit=40,
    )

    chunks_context = "\n\n".join(
        f"[{c.file_name} | trang {c.page_number}]\n{c.content[:600]}"
        for c in private_chunks[:20]
    )

    prompt = build_syllabus_merge_prompt(
        base_tree_json=json.dumps(req.baseSyllabusTree, ensure_ascii=False)[:6000],
        private_docs_json=json.dumps([d.model_dump() for d in req.privateDocuments], ensure_ascii=False),
        private_chunks_context=chunks_context or "(Chưa có chunk văn bản — dựa vào metadata tài liệu)",
    )

    llm_res = get_llm_client().generate_structured(
        prompt=prompt,
        response_model=StrictSyllabusMergeLLMOutput,
        system_instruction=SYSTEM_MATH_TUTOR,
        temperature=0.15,
        fallback_fn=lambda: StrictSyllabusMergeLLMOutput.model_validate(
            _deterministic_merge(req, private_chunks).model_dump()
        ),
    )
    return SyllabusMergeResponse(
        mergedSyllabusTree=llm_res.mergedSyllabusTree.model_dump(),
        diffSummary=llm_res.diffSummary,
        aiGenerated=llm_res.aiGenerated,
    )


def _deterministic_build_from_scratch(
    req: BuildFromScratchRequest,
    private_chunks: List[RetrievedChunk],
) -> BuildFromScratchResponse:
    """Builds a structured SyllabusTree directly from private chunk headings when offline."""
    chapters: List[Dict[str, Any]] = []
    heading_re = re.compile(r"^#{1,3}\s+(.+)$", re.MULTILINE)

    extracted_titles: List[tuple[str, str, int]] = []
    for c in private_chunks:
        for match in heading_re.finditer(c.content):
            title = match.group(1).strip().strip("*")
            if 4 <= len(title) <= 120:
                extracted_titles.append((title, c.file_name, c.page_number))

    doc_name = req.privateDocuments[0].fileName if req.privateDocuments else "tai-lieu-rieng.pdf"
    if extracted_titles:
        # Group up to 4 topics per chapter
        seen: Set[str] = set()
        unique_items = []
        for title, fname, page in extracted_titles:
            key = title.lower()
            if key not in seen:
                seen.add(key)
                unique_items.append((title, fname, page))

        chunk_size = 3
        prev_topic_id: str | None = None
        for ch_idx in range(0, min(len(unique_items), 12), chunk_size):
            group = unique_items[ch_idx : ch_idx + chunk_size]
            ch_num = (ch_idx // chunk_size) + 1
            topics = []
            for t_idx, (title, fname, page) in enumerate(group, start=1):
                t_id = f"priv-{ch_num}.{t_idx}"
                topics.append(
                    {
                        "id": t_id,
                        "code": f"{ch_num}.{t_idx}",
                        "title": title,
                        "estimatedMinutes": 35,
                        "prerequisites": [prev_topic_id] if prev_topic_id else [],
                        "isExamFocus": True,
                        "sourcePages": [page],
                        "sourceRefs": [
                            {
                                "sourceLabel": f"{fname}, trang {page}",
                                "fileName": fname,
                                "pageNumber": page,
                                "scope": "private",
                            }
                        ],
                    }
                )
                prev_topic_id = t_id
            chapters.append(
                {
                    "id": f"priv-ch{ch_num}",
                    "code": str(ch_num),
                    "title": f"Chương {ch_num}. {group[0][0]}",
                    "order": ch_num,
                    "totalEstimatedMinutes": sum(t["estimatedMinutes"] for t in topics),
                    "topics": topics,
                }
            )
    else:
        chapters.append(
            {
                "id": "priv-ch1",
                "code": "1",
                "title": f"Chương 1. Kiến thức cốt lõi {req.courseTitle}",
                "order": 1,
                "totalEstimatedMinutes": 75,
                "topics": [
                    {
                        "id": "priv-1.1",
                        "code": "1.1",
                        "title": f"Khái niệm và định lý nền tảng ({req.courseTitle})",
                        "estimatedMinutes": 35,
                        "prerequisites": [],
                        "isExamFocus": True,
                        "sourcePages": [1],
                        "sourceRefs": [
                            {
                                "sourceLabel": f"{doc_name}, trang 1",
                                "fileName": doc_name,
                                "pageNumber": 1,
                                "scope": "private",
                            }
                        ],
                    },
                    {
                        "id": "priv-1.2",
                        "code": "1.2",
                        "title": f"Phương pháp giải bài tập trọng tâm ({req.courseTitle})",
                        "estimatedMinutes": 40,
                        "prerequisites": ["priv-1.1"],
                        "isExamFocus": True,
                        "sourcePages": [2],
                        "sourceRefs": [
                            {
                                "sourceLabel": f"{doc_name}, trang 2",
                                "fileName": doc_name,
                                "pageNumber": 2,
                                "scope": "private",
                            }
                        ],
                    },
                ],
            }
        )

    return BuildFromScratchResponse(syllabusTree={"chapters": chapters}, aiGenerated=True)


def build_syllabus_from_scratch(req: BuildFromScratchRequest) -> BuildFromScratchResponse:
    """Builds a brand-new SyllabusTree solely from user-uploaded private documents."""
    doc_ids = [d.id for d in req.privateDocuments if d.id]
    private_chunks = get_vector_store().get_private_chunks(
        user_id=req.userId,
        course_id=req.courseId,
        document_ids=doc_ids or None,
        limit=40,
    )

    chunks_context = "\n\n".join(
        f"[{c.file_name} | trang {c.page_number}]\n{c.content[:700]}"
        for c in private_chunks[:25]
    )

    prompt = build_syllabus_from_scratch_prompt(
        course_title=req.courseTitle,
        private_docs_json=json.dumps([d.model_dump() for d in req.privateDocuments], ensure_ascii=False),
        private_chunks_context=chunks_context or "(Không có chunk văn bản)",
    )

    llm_res = get_llm_client().generate_structured(
        prompt=prompt,
        response_model=StrictBuildFromScratchLLMOutput,
        system_instruction=SYSTEM_MATH_TUTOR,
        temperature=0.2,
        fallback_fn=lambda: StrictBuildFromScratchLLMOutput.model_validate(
            _deterministic_build_from_scratch(req, private_chunks).model_dump()
        ),
    )
    return BuildFromScratchResponse(
        syllabusTree=llm_res.syllabusTree.model_dump(),
        aiGenerated=llm_res.aiGenerated,
    )
