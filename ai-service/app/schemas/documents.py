"""Schemas for /ai/documents endpoints."""

from typing import Any, Dict, Literal, Optional
from pydantic import BaseModel, Field


DocumentRole = Literal["supplementary", "exam_outline", "syllabus_json"]
DocumentRoleInput = Literal["supplementary", "exam_outline", "syllabus_json", "auto"]


class ClassifyRoleRequest(BaseModel):
    fileUrl: str = Field(default="")
    mimeType: str = Field(..., min_length=1)
    fileName: str = Field(..., min_length=1)


class ClassifyRoleResponse(BaseModel):
    detectedRole: DocumentRole
    confidence: float = Field(..., ge=0.0, le=1.0)
    reason: str


class DocumentIngestRequest(BaseModel):
    jobId: str = Field(..., min_length=1)
    userId: str = Field(..., min_length=1)
    courseId: str = Field(..., min_length=1)
    documentId: str = Field(..., min_length=1)
    fileUrl: str = Field(..., min_length=1)
    mimeType: str = Field(..., min_length=1)
    fileName: str = Field(..., min_length=1)
    fileRole: DocumentRoleInput = "auto"
    callbackUrl: str = Field(default="")


class DocumentIngestResponse(BaseModel):
    accepted: bool = True
    jobId: str


class DocumentIngestCallbackPayload(BaseModel):
    documentId: str
    detectedRole: DocumentRole
    pageCount: int
    chunksEmbedded: int
    parsedSyllabusJson: Optional[Dict[str, Any]] = None


class DeleteVectorsRequest(BaseModel):
    userId: str = Field(..., min_length=1)
    courseId: str = Field(..., min_length=1)
    documentId: Optional[str] = None


class DeleteVectorsResponse(BaseModel):
    deletedChunkCount: int = Field(..., ge=0)
