"""Router /ai/rag — Hybrid Vector Search (strict shared+private isolation) & Health Check."""

from fastapi import APIRouter, Depends, HTTPException, status

from app.middleware.auth import verify_internal_api_key
from app.schemas.rag import RagHealthResponse, RagSearchRequest, RagSearchResponse
from app.services.llm_client import get_llm_client
from app.services.rag_retriever import get_queue_tracker, search_rag_chunks
from app.services.vector_store import get_vector_store

router = APIRouter(prefix="/ai/rag", tags=["RAG & Health"])


@router.post(
    "/search",
    response_model=RagSearchResponse,
    dependencies=[Depends(verify_internal_api_key)],
)
def rag_search(req: RagSearchRequest) -> RagSearchResponse:
    if not req.query.strip():
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="query không được rỗng.")
    try:
        chunks = search_rag_chunks(
            user_id=req.userId,
            course_id=req.courseId,
            base_course_id=req.baseCourseId,
            query=req.query,
            scopes=req.scopes,
            top_k=req.topK,
        )
        return RagSearchResponse(chunks=chunks)
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Lỗi truy vấn pgvector RAG: {exc}",
        ) from exc


@router.get("/health", response_model=RagHealthResponse)
def rag_health() -> RagHealthResponse:
    """Health check for container orchestration & Backend monitoring (no auth required)."""
    gemini_ready = get_llm_client().is_ready
    vector_ready = get_vector_store().health_check()
    depth = get_queue_tracker().depth
    overall = "ok" if (gemini_ready and vector_ready) else "degraded"
    return RagHealthResponse(
        status=overall,
        geminiReady=gemini_ready,
        vectorDbReady=vector_ready,
        workerQueueDepth=depth,
    )
