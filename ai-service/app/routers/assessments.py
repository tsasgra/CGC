"""Router /ai/assessments — Micro-quiz, Chapter/Final Checkpoints, and SymPy Grading."""

from fastapi import APIRouter, Depends, HTTPException, status

from app.middleware.auth import verify_internal_api_key
from app.schemas.assessments import (
    CheckpointGenerateRequest,
    CheckpointGenerateResponse,
    GradeAssessmentRequest,
    GradeAssessmentResponse,
    MicroQuizGenerateRequest,
    MicroQuizGenerateResponse,
)
from app.services.assessment_gen import generate_checkpoint, generate_micro_quiz
from app.services.llm_client import LLMQuotaError
from app.services.math_grader import grade_assessment

router = APIRouter(
    prefix="/ai/assessments",
    tags=["Assessments & Grading"],
    dependencies=[Depends(verify_internal_api_key)],
)


@router.post("/micro-quiz/generate", response_model=MicroQuizGenerateResponse)
def assessments_micro_quiz_generate(req: MicroQuizGenerateRequest) -> MicroQuizGenerateResponse:
    try:
        return generate_micro_quiz(req)
    except LLMQuotaError as exc:
        raise HTTPException(status_code=status.HTTP_429_TOO_MANY_REQUESTS, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail=str(exc)) from exc


@router.post("/checkpoint/generate", response_model=CheckpointGenerateResponse)
def assessments_checkpoint_generate(req: CheckpointGenerateRequest) -> CheckpointGenerateResponse:
    total_weight = sum(cw.weight for cw in req.chapterWeights)
    if total_weight <= 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Tổng tỷ trọng chapterWeights phải lớn hơn 0.",
        )
    try:
        return generate_checkpoint(req)
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc)) from exc
    except LLMQuotaError as exc:
        raise HTTPException(status_code=status.HTTP_429_TOO_MANY_REQUESTS, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail=str(exc)) from exc


@router.post("/grade", response_model=GradeAssessmentResponse)
def assessments_grade(req: GradeAssessmentRequest) -> GradeAssessmentResponse:
    try:
        return grade_assessment(req)
    except Exception as exc:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail=str(exc)) from exc
