"""Schemas for /ai/rag endpoints."""

from typing import List, Literal, Optional
from pydantic import BaseModel, Field


class RagSearchRequest(BaseModel):
    userId: str = Field(..., min_length=1)
    courseId: str = Field(..., min_length=1)
    baseCourseId: Optional[str] = None
    query: str = Field(..., min_length=1)
    topK: int = Field(default=6, ge=1, le=30)
    scopes: List[Literal["shared", "private"]] = Field(default_factory=lambda: ["shared", "private"])


class RagChunkItem(BaseModel):
    chunkId: str
    contentMarkdownLaTeX: str
    similarityScore: float
    scope: Literal["shared", "private"]
    fileName: str
    pageNumber: int
    documentId: Optional[str] = None


class RagSearchResponse(BaseModel):
    chunks: List[RagChunkItem] = Field(default_factory=list)


class RagHealthResponse(BaseModel):
    status: Literal["ok", "degraded"]
    geminiReady: bool
    vectorDbReady: bool
    workerQueueDepth: int = 0
