"""Router /ai/documents — Classify role, background private ingest, and delete private vectors."""

from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException, status

from app.middleware.auth import verify_internal_api_key
from app.schemas.documents import (
    ClassifyRoleRequest,
    ClassifyRoleResponse,
    DeleteVectorsRequest,
    DeleteVectorsResponse,
    DocumentIngestRequest,
    DocumentIngestResponse,
)
from app.services.document_pipeline import classify_document_role, run_document_ingest_job
from app.services.vector_store import get_vector_store

router = APIRouter(
    prefix="/ai/documents",
    tags=["Documents Pipeline"],
    dependencies=[Depends(verify_internal_api_key)],
)

_SUPPORTED_MIMES = {
    "application/pdf",
    "application/json",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "image/png",
    "image/jpeg",
    "image/jpg",
    "image/webp",
    "application/octet-stream",
}
_SUPPORTED_EXTS = (".pdf", ".docx", ".json", ".png", ".jpg", ".jpeg", ".webp")


def _validate_supported_format(file_name: str, mime_type: str) -> None:
    lower_name = (file_name or "").lower()
    lower_mime = (mime_type or "").lower()
    if lower_mime not in _SUPPORTED_MIMES and not lower_name.endswith(_SUPPORTED_EXTS):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Định dạng file không được hỗ trợ: {file_name} ({mime_type})",
        )


@router.post("/classify-role", response_model=ClassifyRoleResponse)
def classify_role(req: ClassifyRoleRequest) -> ClassifyRoleResponse:
    _validate_supported_format(req.fileName, req.mimeType)
    try:
        return classify_document_role(req)
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail=str(exc)) from exc


@router.post("/ingest", response_model=DocumentIngestResponse)
def ingest_document(
    req: DocumentIngestRequest,
    background_tasks: BackgroundTasks,
) -> DocumentIngestResponse:
    """Queues background ingestion for PDF/DOCX/Image/JSON into pgvector (scope='private') + callback."""
    _validate_supported_format(req.fileName, req.mimeType)
    background_tasks.add_task(run_document_ingest_job, req)
    return DocumentIngestResponse(accepted=True, jobId=req.jobId)


@router.delete("/vectors", response_model=DeleteVectorsResponse)
@router.post("/vectors/delete", response_model=DeleteVectorsResponse)
def delete_vectors(req: DeleteVectorsRequest) -> DeleteVectorsResponse:
    """Deletes ONLY `scope='private'` vectors scoped to (userId, courseId[, documentId])."""
    try:
        deleted = get_vector_store().delete_private_vectors(
            user_id=req.userId,
            course_id=req.courseId,
            document_id=req.documentId,
        )
        return DeleteVectorsResponse(deletedChunkCount=deleted)
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Lỗi khi xóa vector cá nhân: {exc}",
        ) from exc
