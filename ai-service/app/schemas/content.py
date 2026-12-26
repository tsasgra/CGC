"""Schemas for /ai/content endpoints (Screen 04 Topic Summary & Q&A)."""

from typing import List, Literal, Optional
from pydantic import BaseModel, Field

from app.schemas.common import Citation, SourceRef, WorkedExample


class TopicSummaryRequest(BaseModel):
    userId: str = Field(..., min_length=1)
    courseId: str = Field(..., min_length=1)
    baseCourseId: Optional[str] = None
    topicId: str = Field(..., min_length=1)
    topicTitle: str = Field(..., min_length=1)
    sourceRefs: List[SourceRef] = Field(default_factory=list)
    learnerType: str = "student_year_1"
    goalLevel: str = "good"
    diagnosticGapNote: Optional[str] = None


class TopicSummaryResponse(BaseModel):
    summaryMarkdownLaTeX: str
    keyFormulasLaTeX: List[str] = Field(default_factory=list)
    workedExamples: List[WorkedExample] = Field(default_factory=list)
    commonMistakesLaTeX: List[str] = Field(default_factory=list)
    citations: List[Citation] = Field(default_factory=list)
    aiGenerated: bool = True


class ChatTurn(BaseModel):
    role: Literal["user", "assistant"]
    content: str


class TopicQARequest(BaseModel):
    userId: str = Field(..., min_length=1)
    courseId: str = Field(..., min_length=1)
    baseCourseId: Optional[str] = None
    topicId: str = Field(..., min_length=1)
    topicTitle: str = Field(..., min_length=1)
    question: str = Field(..., min_length=1, max_length=2000)
    chatHistory: List[ChatTurn] = Field(default_factory=list)


class TopicQAResponse(BaseModel):
    answerMarkdownLaTeX: str
    citations: List[Citation] = Field(default_factory=list)
    isOffTopic: bool = False
    aiGenerated: bool = True
