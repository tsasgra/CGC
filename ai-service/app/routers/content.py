"""Router /ai/content — Topic Summary (Screen 04) & Topic Q&A."""

from fastapi import APIRouter, Depends, HTTPException, status

from app.middleware.auth import verify_internal_api_key
from app.schemas.content import (
    TopicQARequest,
    TopicQAResponse,
    TopicSummaryRequest,
    TopicSummaryResponse,
)
from app.services.content_gen import answer_topic_qa, generate_topic_summary
from app.services.llm_client import LLMQuotaError

router = APIRouter(
    prefix="/ai/content",
    tags=["Learning Content"],
    dependencies=[Depends(verify_internal_api_key)],
)


@router.post("/topic-summary", response_model=TopicSummaryResponse)
def content_topic_summary(req: TopicSummaryRequest) -> TopicSummaryResponse:
    try:
        return generate_topic_summary(req)
    except LLMQuotaError as exc:
        raise HTTPException(status_code=status.HTTP_429_TOO_MANY_REQUESTS, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail=str(exc)) from exc


@router.post("/topic-qa", response_model=TopicQAResponse)
def content_topic_qa(req: TopicQARequest) -> TopicQAResponse:
    if not req.question.strip():
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Câu hỏi không được rỗng.")
    try:
        return answer_topic_qa(req)
    except LLMQuotaError as exc:
        raise HTTPException(status_code=status.HTTP_429_TOO_MANY_REQUESTS, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail=str(exc)) from exc
