"""Router /ai/syllabus — AI Merger & Build-from-scratch."""

from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException, status

from app.middleware.auth import verify_internal_api_key
from app.schemas.syllabus import (
    BuildFromScratchRequest,
    BuildFromScratchResponse,
    SyllabusMergeRequest,
    SyllabusMergeResponse,
)
from app.services.document_pipeline import send_backend_callback
from app.services.llm_client import LLMQuotaError
from app.services.syllabus_merger import build_syllabus_from_scratch, merge_syllabus

router = APIRouter(
    prefix="/ai/syllabus",
    tags=["Syllabus Merger"],
    dependencies=[Depends(verify_internal_api_key)],
)


@router.post("/merge", response_model=SyllabusMergeResponse)
def syllabus_merge(
    req: SyllabusMergeRequest,
    background_tasks: BackgroundTasks,
) -> SyllabusMergeResponse:
    if not req.baseSyllabusTree or not req.baseSyllabusTree.get("chapters"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Thiếu baseSyllabusTree hợp lệ để hợp nhất.",
        )
    try:
        result = merge_syllabus(req)
        if req.callbackUrl and req.jobId:
            background_tasks.add_task(
                send_backend_callback,
                req.callbackUrl,
                req.jobId,
                "syllabus_merge",
                "completed",
                result.model_dump(),
            )
        return result
    except LLMQuotaError as exc:
        raise HTTPException(status_code=status.HTTP_429_TOO_MANY_REQUESTS, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail=str(exc)) from exc


@router.post("/build-from-scratch", response_model=BuildFromScratchResponse)
def syllabus_build_from_scratch(
    req: BuildFromScratchRequest,
    background_tasks: BackgroundTasks,
) -> BuildFromScratchResponse:
    if not req.privateDocuments:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cần ít nhất 1 tài liệu cá nhân trong privateDocuments để dựng cây kiến thức.",
        )
    try:
        result = build_syllabus_from_scratch(req)
        if req.callbackUrl and req.jobId:
            background_tasks.add_task(
                send_backend_callback,
                req.callbackUrl,
                req.jobId,
                "syllabus_build",
                "completed",
                result.model_dump(),
            )
        return result
    except LLMQuotaError as exc:
        raise HTTPException(status_code=status.HTTP_429_TOO_MANY_REQUESTS, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail=str(exc)) from exc
