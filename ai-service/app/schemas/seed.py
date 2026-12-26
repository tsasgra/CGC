"""Schemas for /ai/seed endpoints."""

from typing import Optional
from pydantic import BaseModel, Field

from app.schemas.common import SyllabusTree


class IngestBaseCourseRequest(BaseModel):
    baseCourseId: str = Field(..., min_length=1)
    subjectTitle: str = Field(..., min_length=1)
    storagePath: str = Field(default="")
    pdfUrl: str = Field(default="")
    localPath: Optional[str] = Field(
        default=None,
        description="Optional local PDF path or directory for offline/dev seeding.",
    )


class IngestBaseCourseResponse(BaseModel):
    baseCourseId: str
    totalPages: int
    chunksEmbedded: int
    baseSyllabusTree: SyllabusTree
