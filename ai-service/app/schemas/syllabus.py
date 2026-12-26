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
