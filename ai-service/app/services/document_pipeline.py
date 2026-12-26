"""Document Role Classification & Background Ingestion Pipeline (scope: private)."""

from __future__ import annotations

import logging
from typing import Any, Dict, Optional

import httpx

from app.config import get_settings
from app.prompts.math_prompts import SYSTEM_MATH_TUTOR, build_classify_role_prompt
from app.schemas.documents import (
    ClassifyRoleRequest,
    ClassifyRoleResponse,
    DocumentIngestRequest,
    DocumentRole,
)
from app.services.chunker_embedder import chunk_and_embed_document
from app.services.llm_client import get_llm_client
from app.services.pdf_parser import download_file_bytes, parse_document_bytes
from app.services.rag_retriever import get_queue_tracker
from app.services.vector_store import get_vector_store

logger = logging.getLogger(__name__)

_EXAM_KEYWORDS = [
    "đề cương",
    "de cuong",
    "de-cuong",
    "decuong",
    "đề thi",
    "de thi",
    "de-thi",
    "giữa kỳ",
    "cuối kỳ",
    "final",
    "midterm",
    "exam",
    "outline",
    "ôn thi",
    "kiểm tra",
    "trắc nghiệm",
]


def _heuristic_classify(file_name: str, mime_type: str, sample_text: str = "") -> ClassifyRoleResponse:
    lower_name = (file_name or "").lower()
    lower_mime = (mime_type or "").lower()
    combined = f"{lower_name} {(sample_text or '').lower()[:1500]}"

    if lower_mime == "application/json" or lower_name.endswith(".json"):
        return ClassifyRoleResponse(
            detectedRole="syllabus_json",
            confidence=0.99,
            reason="Tệp JSON chứa cấu trúc cây chương/chủ đề (syllabus_json).",
        )

    matched = [kw for kw in _EXAM_KEYWORDS if kw in combined]
    if matched:
        return ClassifyRoleResponse(
            detectedRole="exam_outline",
            confidence=min(0.95, 0.78 + 0.05 * len(matched)),
            reason=f"Nhận diện từ khóa đề cương / đề thi ({', '.join(matched[:3])}).",
        )

    return ClassifyRoleResponse(
        detectedRole="supplementary",
        confidence=0.85,
        reason="Tài liệu lý thuyết / slide / bài tập học bổ sung.",
    )


def classify_document_role(req: ClassifyRoleRequest) -> ClassifyRoleResponse:
    """Classifies an uploaded document into supplementary | exam_outline | syllabus_json."""
    lower_name = req.fileName.lower()
    lower_mime = req.mimeType.lower()

    if lower_mime == "application/json" or lower_name.endswith(".json"):
        return ClassifyRoleResponse(
            detectedRole="syllabus_json",
            confidence=0.99,
            reason="Định dạng JSON chuẩn cấu trúc đề cương (syllabus_json).",
        )

    sample_text = ""
    if req.fileUrl:
        try:
            data = download_file_bytes(req.fileUrl)
            parsed = parse_document_bytes(data, req.fileName, req.mimeType)
            if parsed.pages:
                sample_text = parsed.pages[0].markdown_latex[:2500]
        except Exception as exc:
            logger.info("Skipping file preview download during role classification: %s", exc)

    fallback = _heuristic_classify(req.fileName, req.mimeType, sample_text)
    if not sample_text:
        return fallback

    prompt = build_classify_role_prompt(req.fileName, sample_text)
    return get_llm_client().generate_structured(
        prompt=prompt,
        response_model=ClassifyRoleResponse,
        system_instruction=SYSTEM_MATH_TUTOR,
        temperature=0.1,
        fallback_fn=lambda: fallback,
    )


def send_backend_callback(
    callback_url: str,
    job_id: str,
    job_type: str,
    status: str,
    payload: Optional[Dict[str, Any]] = None,
    error: Optional[str] = None,
) -> None:
    """Posts async job result back to Express Backend `/api/internal/ai-callback`."""
    if not callback_url or not callback_url.startswith(("http://", "https://")):
        return
    settings = get_settings()
    body: Dict[str, Any] = {
        "jobId": job_id,
        "jobType": job_type,
        "status": status,
    }
    if payload is not None:
        body["payload"] = payload
    if error is not None:
        body["error"] = error
    headers = {
        "Content-Type": "application/json",
        "x-internal-api-key": settings.internal_api_key,
    }
    try:
        with httpx.Client(timeout=15.0) as client:
            resp = client.post(callback_url, json=body, headers=headers)
            resp.raise_for_status()
            logger.info("Callback delivered to %s for job=%s (%s)", callback_url, job_id, status)
    except Exception as exc:
        logger.warning("Failed to deliver callback to %s for job=%s: %s", callback_url, job_id, exc)


def run_document_ingest_job(req: DocumentIngestRequest) -> Dict[str, Any]:
    """Executes background ingestion: download -> parse -> chunk -> embed -> upsert private -> callback."""
    tracker = get_queue_tracker()
    tracker.increment()
    try:
        data = download_file_bytes(req.fileUrl)
        parsed = parse_document_bytes(data, req.fileName, req.mimeType)

        detected_role: DocumentRole
        if req.fileRole == "auto":
            sample = parsed.pages[0].markdown_latex[:2500] if parsed.pages else ""
            detected_role = _heuristic_classify(req.fileName, req.mimeType, sample).detectedRole
        else:
            detected_role = req.fileRole

        chunks = chunk_and_embed_document(
            parsed,
            extra_metadata={
                "file_role": detected_role,
                "mime_type": req.mimeType,
            },
        )

        embedded_count = get_vector_store().upsert_private_chunks(
            user_id=req.userId,
            course_id=req.courseId,
            document_id=req.documentId,
            chunks=chunks,
        )

        payload: Dict[str, Any] = {
            "documentId": req.documentId,
            "detectedRole": detected_role,
            "pageCount": parsed.page_count,
            "chunksEmbedded": embedded_count,
        }
        if parsed.parsed_syllabus_json is not None:
            payload["parsedSyllabusJson"] = parsed.parsed_syllabus_json

        send_backend_callback(
            callback_url=req.callbackUrl,
            job_id=req.jobId,
            job_type="doc_ingest",
            status="completed",
            payload=payload,
        )
        return payload
    except Exception as exc:
        logger.exception("Document ingest failed for job=%s doc=%s", req.jobId, req.documentId)
        send_backend_callback(
            callback_url=req.callbackUrl,
            job_id=req.jobId,
            job_type="doc_ingest",
            status="failed",
            error=str(exc),
        )
        raise
    finally:
        tracker.decrement()
