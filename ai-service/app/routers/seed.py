"""Router /ai/seed — Dev Seed Pipeline for shared base courses."""

from pathlib import Path
from typing import List

from fastapi import APIRouter, Depends, HTTPException, status

from app.middleware.auth import verify_admin_seed_guard
from app.prompts.math_prompts import SYSTEM_MATH_TUTOR, build_syllabus_from_scratch_prompt
from app.schemas.common import SyllabusChapter, SyllabusTopic, SyllabusTree
from app.schemas.seed import IngestBaseCourseRequest, IngestBaseCourseResponse
from app.services.chunker_embedder import chunk_and_embed_document
from app.services.llm_client import LLMQuotaError, get_llm_client
from app.services.pdf_parser import ParsedDocument, download_file_bytes, parse_pdf_bytes, parse_pdf_file
from app.services.vector_store import get_vector_store

router = APIRouter(prefix="/ai/seed", tags=["Seed Pipeline"])


@router.post(
    "/ingest-base-course",
    response_model=IngestBaseCourseResponse,
    dependencies=[Depends(verify_admin_seed_guard)],
)
def ingest_base_course(req: IngestBaseCourseRequest) -> IngestBaseCourseResponse:
    """Extracts canonical PDF(s) -> chunks by page -> embeds -> upserts scope='shared' -> builds Base Syllabus Tree."""
    parsed_docs: List[ParsedDocument] = []

    if req.localPath:
        local_target = Path(req.localPath)
        if not local_target.exists():
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"localPath không tồn tại: {req.localPath}",
            )
        if local_target.is_dir():
            pdf_files = sorted(local_target.rglob("*.pdf"))
            if not pdf_files:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Không tìm thấy file PDF nào trong thư mục: {req.localPath}",
                )
            for pf in pdf_files:
                parsed_docs.append(parse_pdf_file(pf))
        else:
            if local_target.suffix.lower() != ".pdf":
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="File nguồn phải là định dạng PDF.",
                )
            parsed_docs.append(parse_pdf_file(local_target))
    elif req.pdfUrl:
        try:
            data = download_file_bytes(req.pdfUrl)
            fname = Path(req.storagePath or req.pdfUrl.split("?")[0]).name or f"{req.baseCourseId}.pdf"
            parsed_docs.append(parse_pdf_bytes(data, file_name=fname))
        except Exception as exc:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Không thể tải hoặc đọc file PDF nguồn: {exc}",
            ) from exc
    else:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cần cung cấp `pdfUrl` hoặc `localPath` để trích xuất môn học mẫu.",
        )

    total_pages = 0
    total_chunks = 0
    sample_context_parts: List[str] = []
    store = get_vector_store()

    for pdoc in parsed_docs:
        total_pages += pdoc.page_count
        chunks = chunk_and_embed_document(
            pdoc,
            extra_metadata={"subject_title": req.subjectTitle, "storage_path": req.storagePath},
        )
        total_chunks += store.upsert_shared_chunks(
            base_course_id=req.baseCourseId,
            chunks=chunks,
            replace_existing_for_file=True,
        )
        if pdoc.pages:
            sample_context_parts.append(
                f"[{pdoc.file_name} | {pdoc.page_count} trang]\n{pdoc.pages[0].markdown_latex[:500]}"
            )

    def _fallback_tree() -> SyllabusTree:
        chapters: List[SyllabusChapter] = []
        for idx, pdoc in enumerate(parsed_docs[:6], start=1):
            topics = [
                SyllabusTopic(
                    id=f"{req.baseCourseId}-t{idx}.1",
                    code=f"{idx}.1",
                    title=Path(pdoc.file_name).stem,
                    estimatedMinutes=35,
                    prerequisites=[] if idx == 1 else [f"{req.baseCourseId}-t{idx - 1}.1"],
                    sourcePages=list(range(1, min(pdoc.page_count, 5) + 1)),
                )
            ]
            chapters.append(
                SyllabusChapter(
                    id=f"{req.baseCourseId}-ch{idx}",
                    code=str(idx),
                    title=f"Chương {idx}. {Path(pdoc.file_name).stem}",
                    order=idx,
                    totalEstimatedMinutes=35,
                    topics=topics,
                )
            )
        return SyllabusTree(chapters=chapters)

    prompt = build_syllabus_from_scratch_prompt(
        course_title=req.subjectTitle,
        private_docs_json=str([{"fileName": d.file_name, "pages": d.page_count} for d in parsed_docs]),
        private_chunks_context="\n\n".join(sample_context_parts)[:6000],
    )

    try:
        syllabus_tree = get_llm_client().generate_structured(
            prompt=prompt,
            response_model=SyllabusTree,
            system_instruction=SYSTEM_MATH_TUTOR,
            temperature=0.15,
            fallback_fn=_fallback_tree,
        )
    except LLMQuotaError as exc:
        raise HTTPException(status_code=status.HTTP_429_TOO_MANY_REQUESTS, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail=str(exc)) from exc

    return IngestBaseCourseResponse(
        baseCourseId=req.baseCourseId,
        totalPages=total_pages,
        chunksEmbedded=total_chunks,
        baseSyllabusTree=syllabus_tree,
    )
