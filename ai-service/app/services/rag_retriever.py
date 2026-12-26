"""Hybrid RAG retriever and active worker queue tracker."""

from __future__ import annotations

import threading
from typing import List, Optional

from app.schemas.rag import RagChunkItem
from app.services.llm_client import get_llm_client
from app.services.vector_store import RetrievedChunk, get_vector_store


class WorkerQueueTracker:
    """Thread-safe counter tracking in-flight background jobs for `/ai/rag/health`."""

    def __init__(self) -> None:
        self._lock = threading.Lock()
        self._depth = 0

    def increment(self) -> None:
        with self._lock:
            self._depth += 1

    def decrement(self) -> None:
        with self._lock:
            self._depth = max(0, self._depth - 1)

    @property
    def depth(self) -> int:
        with self._lock:
            return self._depth


_queue_tracker = WorkerQueueTracker()


def get_queue_tracker() -> WorkerQueueTracker:
    return _queue_tracker


def search_rag_chunks(
    user_id: str,
    course_id: str,
    query: str,
    base_course_id: Optional[str] = None,
    scopes: Optional[List[str]] = None,
    top_k: int = 6,
) -> List[RagChunkItem]:
    """Embeds query and retrieves strictly-isolated shared + private chunks."""
    llm = get_llm_client()
    store = get_vector_store()
    query_vec = llm.embed_texts([query])[0]
    retrieved: List[RetrievedChunk] = store.search(
        query_embedding=query_vec,
        user_id=user_id,
        course_id=course_id,
        base_course_id=base_course_id,
        scopes=scopes or ["shared", "private"],
        top_k=top_k,
    )
    return [
        RagChunkItem(
            chunkId=r.chunk_id,
            contentMarkdownLaTeX=r.content,
            similarityScore=r.similarity,
            scope=r.scope,
            fileName=r.file_name,
            pageNumber=r.page_number,
            documentId=r.document_id,
        )
        for r in retrieved
    ]


def format_chunks_for_prompt(chunks: List[RagChunkItem], max_chars: int = 7000) -> str:
    """Formats retrieved chunks with exact file names and page numbers for grounded generation."""
    if not chunks:
        return ""
    parts: List[str] = []
    used = 0
    for idx, ch in enumerate(chunks, start=1):
        header = f"[Nguồn {idx} | scope={ch.scope} | file={ch.fileName} | trang={ch.pageNumber}]"
        block = f"{header}\n{ch.contentMarkdownLaTeX.strip()}"
        if used + len(block) > max_chars and parts:
            break
        parts.append(block)
        used += len(block)
    return "\n\n---\n\n".join(parts)
