"""Shared Pydantic models used across all AI Service endpoints."""

from typing import Any, List, Literal, Optional
from pydantic import BaseModel, ConfigDict, Field


class SourceRef(BaseModel):
    model_config = ConfigDict(extra="allow")

    sourceType: Optional[Literal["pdf", "ai_supplemented", "docx", "image", "json"]] = None
    sourceLabel: Optional[str] = None
    fileName: str = "tailieu.pdf"
    pageNumber: Optional[int] = 1
    scope: Literal["shared", "private"] = "shared"
    excerpt: Optional[str] = None


class Citation(BaseModel):
    sourceType: Optional[Literal["pdf", "ai_supplemented", "docx", "image", "json"]] = "pdf"
    sourceLabel: str
    fileName: str
    pageNumber: Optional[int] = None
    scope: Literal["shared", "private"] = "shared"
    excerpt: Optional[str] = None


class QuestionCitation(BaseModel):
    sourceLabel: Optional[str] = None
    fileName: str = "tailieu.pdf"
    pageNumber: Optional[int] = 1


class WorkedExample(BaseModel):
    problemLaTeX: str
    stepsLaTeX: List[str] = Field(default_factory=list)
    finalAnswerLaTeX: str


class SyllabusTopic(BaseModel):
    model_config = ConfigDict(extra="allow")

    id: Optional[str] = None
    code: Optional[str] = ""
    title: str
    estimatedMinutes: int = Field(default=35, ge=5, le=480)
    prerequisites: List[str] = Field(default_factory=list)
    sourcePages: List[int] = Field(default_factory=list)
    isExamFocus: bool = False
    sourceRefs: List[SourceRef] = Field(default_factory=list)


class SyllabusChapter(BaseModel):
    model_config = ConfigDict(extra="allow")

    id: Optional[str] = None
    code: Optional[str] = ""
    title: str
    order: int = Field(default=1, ge=1)
    totalEstimatedMinutes: Optional[int] = None
    topics: List[SyllabusTopic] = Field(default_factory=list)


class SyllabusTree(BaseModel):
    model_config = ConfigDict(extra="allow")

    chapters: List[SyllabusChapter] = Field(default_factory=list)


class QuestionWithAnswer(BaseModel):
    model_config = ConfigDict(extra="allow")

    id: str
    questionHash: Optional[str] = None
    chapterId: Optional[str] = None
    topicId: Optional[str] = None
    type: Literal["mcq", "true_false", "fill_blank"] = "mcq"
    promptLaTeX: str
    optionsLaTeX: Optional[List[str]] = None
    hintLaTeX: Optional[str] = None
    correctAnswerLaTeX: str
    explanationLaTeX: str = ""
    sourceCitation: Optional[QuestionCitation] = None


class UserAnswer(BaseModel):
    questionId: str
    answer: Optional[Any] = None
