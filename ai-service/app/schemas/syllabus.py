"""Schemas for /ai/syllabus endpoints (AI Merger & Build-from-Scratch)."""

from typing import Any, Dict, List, Optional
from pydantic import BaseModel, Field


class PrivateDocumentRef(BaseModel):
    id: str
    fileName: str
    fileRole: str = "supplementary"


class SyllabusMergeRequest(BaseModel):
    jobId: str = Field(default="")
    userId: str = Field(..., min_length=1)
    courseId: str = Field(..., min_length=1)
    baseSyllabusTree: Dict[str, Any]
    privateDocuments: List[PrivateDocumentRef] = Field(default_factory=list)
    callbackUrl: Optional[str] = None


class SyllabusDiffSummary(BaseModel):
    enrichedTopicsCount: int = 0
    newTopicsCount: int = 0
    examFocusTopicIds: List[str] = Field(default_factory=list)
    suggestedHiddenTopicIds: List[str] = Field(default_factory=list)


class StrictSourceRef(BaseModel):
    sourceType: Optional[str] = "pdf"
    sourceLabel: Optional[str] = None
    fileName: str = "tailieu.pdf"
    pageNumber: Optional[int] = 1
    scope: str = "shared"
    excerpt: Optional[str] = None


class StrictSyllabusTopic(BaseModel):
    id: Optional[str] = None
    code: str = ""
    title: str
    estimatedMinutes: int = Field(default=35, ge=5, le=480)
    prerequisites: List[str] = Field(default_factory=list)
    sourcePages: List[int] = Field(default_factory=list)
    isExamFocus: bool = False
    sourceRefs: List[StrictSourceRef] = Field(default_factory=list)


class StrictSyllabusChapter(BaseModel):
    id: Optional[str] = None
    code: str = ""
    title: str
    order: int = Field(default=1, ge=1)
    totalEstimatedMinutes: Optional[int] = None
    topics: List[StrictSyllabusTopic] = Field(default_factory=list)


class StrictSyllabusTree(BaseModel):
    chapters: List[StrictSyllabusChapter] = Field(default_factory=list)


class StrictSyllabusMergeLLMOutput(BaseModel):
    mergedSyllabusTree: StrictSyllabusTree
    diffSummary: SyllabusDiffSummary
    aiGenerated: bool = True


class StrictBuildFromScratchLLMOutput(BaseModel):
    syllabusTree: StrictSyllabusTree
    aiGenerated: bool = True


class SyllabusMergeResponse(BaseModel):
    mergedSyllabusTree: Dict[str, Any]
    diffSummary: SyllabusDiffSummary
    aiGenerated: bool = True


class BuildFromScratchRequest(BaseModel):
    jobId: str = Field(default="")
    userId: str = Field(..., min_length=1)
    courseId: str = Field(..., min_length=1)
    courseTitle: str = Field(..., min_length=1)
    privateDocuments: List[PrivateDocumentRef] = Field(default_factory=list)
    callbackUrl: Optional[str] = None


class BuildFromScratchResponse(BaseModel):
    syllabusTree: Dict[str, Any]
    aiGenerated: bool = True
