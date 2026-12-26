"""Page-aware chunking & 768-dim vector embedding pipeline."""

from __future__ import annotations

from dataclasses import dataclass, field
from typing import Any, Dict, List, Optional

from app.config import get_settings
from app.services.llm_client import get_llm_client
from app.services.pdf_parser import ParsedDocument, ParsedPage


@dataclass
class DocumentChunk:
    file_name: str
    page_number: int
    chunk_index: int
    content: str
    embedding: List[float] = field(default_factory=list)
    metadata: Dict[str, Any] = field(default_factory=dict)


def split_page_into_chunks(
    page: ParsedPage,
    file_name: str,
    max_chars: Optional[int] = None,
    overlap_chars: Optional[int] = None,
    extra_metadata: Optional[Dict[str, Any]] = None,
) -> List[DocumentChunk]:
    """Splits a single page into paragraph-preserving chunks with soft overlap."""
    settings = get_settings()
    limit = max_chars or settings.chunk_max_chars
    overlap = overlap_chars or settings.chunk_overlap_chars

    text = (page.markdown_latex or "").strip()
    if not text:
        return []

    if len(text) <= limit:
        return [
            DocumentChunk(
                file_name=file_name,
                page_number=page.page_number,
                chunk_index=0,
                content=text,
                metadata=dict(extra_metadata or {}),
            )
        ]

    paragraphs = [p.strip() for p in text.split("\n\n") if p.strip()]
    chunks: List[DocumentChunk] = []
    current_parts: List[str] = []
    current_len = 0
    chunk_idx = 0

    for para in paragraphs:
        if len(para) > limit:
            # Flush existing buffer first
            if current_parts:
                chunks.append(
                    DocumentChunk(
                        file_name=file_name,
                        page_number=page.page_number,
                        chunk_index=chunk_idx,
                        content="\n\n".join(current_parts),
                        metadata=dict(extra_metadata or {}),
                    )
                )
                chunk_idx += 1
                current_parts = []
                current_len = 0
            # Slice oversized paragraph with overlap
            step = max(1, limit - overlap)
            for start in range(0, len(para), step):
                sub = para[start : start + limit].strip()
                if sub:
                    chunks.append(
                        DocumentChunk(
                            file_name=file_name,
                            page_number=page.page_number,
                            chunk_index=chunk_idx,
                            content=sub,
                            metadata=dict(extra_metadata or {}),
                        )
                    )
                    chunk_idx += 1
            continue

        if current_parts and current_len + len(para) + 2 > limit:
            merged = "\n\n".join(current_parts)
            chunks.append(
                DocumentChunk(
                    file_name=file_name,
                    page_number=page.page_number,
                    chunk_index=chunk_idx,
                    content=merged,
                    metadata=dict(extra_metadata or {}),
                )
            )
            chunk_idx += 1
            tail = merged[-overlap:].strip() if overlap > 0 else ""
            current_parts = [tail, para] if tail else [para]
            current_len = sum(len(p) for p in current_parts) + 2
        else:
            current_parts.append(para)
            current_len += len(para) + 2

    if current_parts:
        chunks.append(
            DocumentChunk(
                file_name=file_name,
                page_number=page.page_number,
                chunk_index=chunk_idx,
                content="\n\n".join(current_parts),
                metadata=dict(extra_metadata or {}),
            )
        )

    return chunks


def chunk_and_embed_document(
    parsed_doc: ParsedDocument,
    extra_metadata: Optional[Dict[str, Any]] = None,
) -> List[DocumentChunk]:
    """Chunks all pages of a parsed document and attaches 768-dim embeddings."""
    all_chunks: List[DocumentChunk] = []
    for page in parsed_doc.pages:
        page_chunks = split_page_into_chunks(
            page=page,
            file_name=parsed_doc.file_name,
            extra_metadata=extra_metadata,
        )
        all_chunks.extend(page_chunks)

    if not all_chunks:
        return []

    embeddings = get_llm_client().embed_texts([c.content for c in all_chunks])
    for chunk, vec in zip(all_chunks, embeddings):
        chunk.embedding = vec
    return all_chunks
