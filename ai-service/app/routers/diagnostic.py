"""Router /ai/diagnostic — Prior knowledge parsing, Diagnostic generation, and evaluation."""

from fastapi import APIRouter, Depends, HTTPException, status

from app.middleware.auth import verify_internal_api_key
from app.schemas.diagnostic import (
    DiagnosticEvaluateRequest,
    DiagnosticEvaluateResponse,
    DiagnosticGenerateRequest,
    DiagnosticGenerateResponse,
    ParsePriorKnowledgeRequest,
    ParsePriorKnowledgeResponse,
)
from app.services.assessment_gen import generate_diagnostic, parse_prior_knowledge
from app.services.llm_client import LLMQuotaError
from app.services.math_grader import evaluate_diagnostic

router = APIRouter(
    prefix="/ai/diagnostic",
    tags=["Diagnostic Assessment"],
    dependencies=[Depends(verify_internal_api_key)],
)


@router.post("/parse-prior-knowledge", response_model=ParsePriorKnowledgeResponse)
def diagnostic_parse_prior_knowledge(req: ParsePriorKnowledgeRequest) -> ParsePriorKnowledgeResponse:
    if not req.priorKnowledgeNote.strip():
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="priorKnowledgeNote không được rỗng.")
    try:
        return parse_prior_knowledge(req)
    except LLMQuotaError as exc:
        raise HTTPException(status_code=status.HTTP_429_TOO_MANY_REQUESTS, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail=str(exc)) from exc


@router.post("/generate", response_model=DiagnosticGenerateResponse)
def diagnostic_generate(req: DiagnosticGenerateRequest) -> DiagnosticGenerateResponse:
    try:
        return generate_diagnostic(req)
    except LLMQuotaError as exc:
        raise HTTPException(status_code=status.HTTP_429_TOO_MANY_REQUESTS, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail=str(exc)) from exc


@router.post("/evaluate", response_model=DiagnosticEvaluateResponse)
def diagnostic_evaluate(req: DiagnosticEvaluateRequest) -> DiagnosticEvaluateResponse:
    try:
        return evaluate_diagnostic(req)
    except Exception as exc:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail=str(exc)) from exc
