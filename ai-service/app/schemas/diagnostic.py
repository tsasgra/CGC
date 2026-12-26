"""Schemas for /ai/diagnostic endpoints."""

from typing import Any, Dict, List, Literal, Optional
from pydantic import BaseModel, Field

from app.schemas.common import QuestionCitation, QuestionWithAnswer, SourceRef, UserAnswer


class ParsePriorKnowledgeRequest(BaseModel):
    priorKnowledgeNote: str = Field(..., min_length=1)
    syllabusTree: Dict[str, Any]


class PriorKnowledgeMatch(BaseModel):
    topicId: str
    confidence: float = Field(..., ge=0.0, le=1.0)
    matchedPhrase: str


class ParsePriorKnowledgeResponse(BaseModel):
    suggestedTopicIds: List[str] = Field(default_factory=list)
    matches: List[PriorKnowledgeMatch] = Field(default_factory=list)


class KnownTopicInput(BaseModel):
    topicId: str
    title: str
    sourceRefs: List[SourceRef] = Field(default_factory=list)


class DiagnosticGenerateRequest(BaseModel):
    userId: str = Field(..., min_length=1)
    courseId: str = Field(..., min_length=1)
    baseCourseId: Optional[str] = None
    knownTopics: List[KnownTopicInput] = Field(..., min_length=1)
    learnerType: str = "student_year_1"
    goalLevel: Literal["pass", "good", "excellent"] = "good"
    questionsPerTopic: int = Field(default=1, ge=1, le=3)


class DiagnosticGenerateResponse(BaseModel):
    questions: List[QuestionWithAnswer]
    aiGenerated: bool = True


class DiagnosticEvaluateRequest(BaseModel):
    userId: str = Field(..., min_length=1)
    courseId: str = Field(..., min_length=1)
    questions: List[QuestionWithAnswer] = Field(..., min_length=1)
    userAnswers: List[UserAnswer] = Field(default_factory=list)


class TopicEvaluation(BaseModel):
    topicId: str
    classification: Literal["strong", "has_gap", "unknown"]
    scorePercent: float
    gapSummaryLaTeX: Optional[str] = None
    referSources: List[QuestionCitation] = Field(default_factory=list)


class DiagnosticEvaluateResponse(BaseModel):
    overallScore: float
    topicEvaluations: List[TopicEvaluation]
    aiGenerated: bool = True
