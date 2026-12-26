"""MiuLearn (StudyRoadmap) — FastAPI AI Services Entrypoint (16 Endpoints)."""

from __future__ import annotations

import logging

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import get_settings
from app.routers import assessments, content, diagnostic, documents, rag, seed, syllabus

settings = get_settings()

logging.basicConfig(
    level=getattr(logging, settings.log_level.upper(), logging.INFO),
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
)

app = FastAPI(
    title="MiuLearn AI Services API",
    description=(
        "Internal AI & Document Pipeline service for MiuLearn (StudyRoadmap): "
        "PDF/DOCX/Image/JSON ingestion, Hybrid RAG (shared + private pgvector), "
        "AI Syllabus Merger, KaTeX-safe Topic Summaries, Micro-quiz & Checkpoints, and SymPy Math Grading."
    ),
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register all 7 routers (16 endpoints matching StudyRoadmap_API_Design.xlsx)
app.include_router(seed.router)
app.include_router(documents.router)
app.include_router(syllabus.router)
app.include_router(diagnostic.router)
app.include_router(content.router)
app.include_router(assessments.router)
app.include_router(rag.router)


@app.get("/", tags=["Root"])
def root() -> dict:
    return {
        "service": "miulearn-ai-service",
        "version": "1.0.0",
        "docs": "/docs",
        "health": "/ai/rag/health",
    }
