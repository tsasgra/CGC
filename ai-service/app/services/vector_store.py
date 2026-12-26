"""Vector Store with STRICT `scope='shared'` vs `scope='private'` multi-user isolation.

Supports 3 backends automatically:
1. Direct PostgreSQL + pgvector via `psycopg` when `DATABASE_URL` is configured.
2. Supabase REST + RPC `match_document_chunks` when `SUPABASE_URL` & `SUPABASE_SERVICE_ROLE_KEY` are configured.
3. In-memory cosine-similarity vector store for local dev / automated testing (preserving identical SQL isolation rules).
"""

from __future__ import annotations

import logging
import math
import uuid
from dataclasses import dataclass, field
from typing import Any, Dict, List, Literal, Optional, Sequence

from app.config import get_settings
from app.services.chunker_embedder import DocumentChunk

logger = logging.getLogger(__name__)


@dataclass
class StoredChunk:
    chunk_id: str
    scope: Literal["shared", "private"]
    base_course_id: Optional[str]
    user_id: Optional[str]
    course_id: Optional[str]
    document_id: Optional[str]
    file_name: str
    page_number: int
    chunk_index: int
    content: str
    embedding: List[float]
    metadata: Dict[str, Any] = field(default_factory=dict)


@dataclass
class RetrievedChunk:
    chunk_id: str
    content: str
    similarity: float
    scope: Literal["shared", "private"]
    file_name: str
    page_number: int
    document_id: Optional[str] = None


def _cosine_similarity(a: Sequence[float], b: Sequence[float]) -> float:
    if not a or not b or len(a) != len(b):
        return 0.0
    dot = sum(x * y for x, y in zip(a, b))
    na = math.sqrt(sum(x * x for x in a))
    nb = math.sqrt(sum(y * y for y in b))
    if na == 0.0 or nb == 0.0:
        return 0.0
    return dot / (na * nb)


def _format_pgvector(vec: Sequence[float]) -> str:
    return "[" + ",".join(f"{v:.6f}" for v in vec) + "]"


class VectorStore:
    """Hybrid pgvector / Supabase / in-memory vector store enforcing strict tenant isolation."""

    def __init__(self) -> None:
        self._settings = get_settings()
        self._memory_chunks: List[StoredChunk] = []
        self._supabase_client: Any = None

    @property
    def mode(self) -> str:
        if self._settings.database_url.strip():
            return "psycopg"
        if self._settings.supabase_url.strip() and self._settings.supabase_service_role_key.strip():
            return "supabase"
        return "memory"

    def _get_supabase(self) -> Any:
        if self._supabase_client is None:
            from supabase import create_client

            self._supabase_client = create_client(
                self._settings.supabase_url,
                self._settings.supabase_service_role_key,
            )
        return self._supabase_client

    def health_check(self) -> bool:
        """Verifies connectivity to pgvector/Supabase or reports healthy in-memory mode."""
        if self.mode == "psycopg":
            try:
                import psycopg

                with psycopg.connect(self._settings.database_url, connect_timeout=3) as conn:
                    with conn.cursor() as cur:
                        cur.execute("SELECT 1")
                        return True
            except Exception as exc:
                logger.warning("psycopg health check failed: %s", exc)
                return False

        if self.mode == "supabase":
            try:
                sb = self._get_supabase()
                sb.table("document_chunks").select("id").limit(1).execute()
                return True
            except Exception as exc:
                logger.warning("Supabase vector health check failed: %s", exc)
                return False

        # In-memory store is always available for local/dev mode
        return True

    def upsert_shared_chunks(
        self,
        base_course_id: str,
        chunks: List[DocumentChunk],
        replace_existing_for_file: bool = False,
    ) -> int:
        """Inserts `scope='shared'` chunks associated with a `base_course_id` (user_id MUST be NULL)."""
        if not chunks:
            return 0

        if self.mode == "psycopg":
            import psycopg

            with psycopg.connect(self._settings.database_url) as conn:
                with conn.cursor() as cur:
                    if replace_existing_for_file:
                        file_names = list({c.file_name for c in chunks})
                        cur.execute(
                            "DELETE FROM public.document_chunks "
                            "WHERE scope = 'shared' AND base_course_id = %s AND file_name = ANY(%s)",
                            (base_course_id, file_names),
                        )
                    for c in chunks:
                        cur.execute(
                            """
                            INSERT INTO public.document_chunks
                              (scope, base_course_id, user_id, course_id, document_id, file_name, page_number, chunk_index, content, metadata, embedding)
                            VALUES
                              ('shared', %s, NULL, NULL, NULL, %s, %s, %s, %s, %s::jsonb, %s::vector)
                            """,
                            (
                                base_course_id,
                                c.file_name,
                                c.page_number,
                                c.chunk_index,
                                c.content,
                                _json_dumps(c.metadata),
                                _format_pgvector(c.embedding),
                            ),
                        )
                conn.commit()
            return len(chunks)

        if self.mode == "supabase":
            sb = self._get_supabase()
            if replace_existing_for_file:
                for fname in {c.file_name for c in chunks}:
                    (
                        sb.table("document_chunks")
                        .delete()
                        .eq("scope", "shared")
                        .eq("base_course_id", base_course_id)
                        .eq("file_name", fname)
                        .execute()
                    )
            rows = [
                {
                    "scope": "shared",
                    "base_course_id": base_course_id,
                    "user_id": None,
                    "course_id": None,
                    "document_id": None,
                    "file_name": c.file_name,
                    "page_number": c.page_number,
                    "chunk_index": c.chunk_index,
                    "content": c.content,
                    "metadata": c.metadata,
                    "embedding": _format_pgvector(c.embedding),
                }
                for c in chunks
            ]
            for start in range(0, len(rows), 50):
                sb.table("document_chunks").insert(rows[start : start + 50]).execute()
            return len(rows)

        # Memory mode
        if replace_existing_for_file:
            fnames = {c.file_name for c in chunks}
            self._memory_chunks = [
                m
                for m in self._memory_chunks
                if not (m.scope == "shared" and m.base_course_id == base_course_id and m.file_name in fnames)
            ]
        for c in chunks:
            self._memory_chunks.append(
                StoredChunk(
                    chunk_id=str(uuid.uuid4()),
                    scope="shared",
                    base_course_id=base_course_id,
                    user_id=None,
                    course_id=None,
                    document_id=None,
                    file_name=c.file_name,
                    page_number=c.page_number,
                    chunk_index=c.chunk_index,
                    content=c.content,
                    embedding=list(c.embedding),
                    metadata=dict(c.metadata),
                )
            )
        return len(chunks)

    def upsert_private_chunks(
        self,
        user_id: str,
        course_id: str,
        document_id: str,
        chunks: List[DocumentChunk],
    ) -> int:
        """Inserts `scope='private'` chunks strictly scoped to (user_id, course_id, document_id)."""
        if not chunks:
            return 0

        if self.mode == "psycopg":
            import psycopg

            with psycopg.connect(self._settings.database_url) as conn:
                with conn.cursor() as cur:
                    cur.execute(
                        "DELETE FROM public.document_chunks "
                        "WHERE scope = 'private' AND user_id = %s AND course_id = %s AND document_id = %s",
                        (user_id, course_id, document_id),
                    )
                    for c in chunks:
                        cur.execute(
                            """
                            INSERT INTO public.document_chunks
                              (scope, base_course_id, user_id, course_id, document_id, file_name, page_number, chunk_index, content, metadata, embedding)
                            VALUES
                              ('private', NULL, %s, %s, %s, %s, %s, %s, %s, %s::jsonb, %s::vector)
                            """,
                            (
                                user_id,
                                course_id,
                                document_id,
                                c.file_name,
                                c.page_number,
                                c.chunk_index,
                                c.content,
                                _json_dumps(c.metadata),
                                _format_pgvector(c.embedding),
                            ),
                        )
                conn.commit()
            return len(chunks)

        if self.mode == "supabase":
            sb = self._get_supabase()
            (
                sb.table("document_chunks")
                .delete()
                .eq("scope", "private")
                .eq("user_id", user_id)
                .eq("course_id", course_id)
                .eq("document_id", document_id)
                .execute()
            )
            rows = [
                {
                    "scope": "private",
                    "base_course_id": None,
                    "user_id": user_id,
                    "course_id": course_id,
                    "document_id": document_id,
                    "file_name": c.file_name,
                    "page_number": c.page_number,
                    "chunk_index": c.chunk_index,
                    "content": c.content,
                    "metadata": c.metadata,
                    "embedding": _format_pgvector(c.embedding),
                }
                for c in chunks
            ]
            for start in range(0, len(rows), 50):
                sb.table("document_chunks").insert(rows[start : start + 50]).execute()
            return len(rows)

        # Memory mode
        self._memory_chunks = [
            m
            for m in self._memory_chunks
            if not (
                m.scope == "private"
                and m.user_id == user_id
                and m.course_id == course_id
                and m.document_id == document_id
            )
        ]
        for c in chunks:
            self._memory_chunks.append(
                StoredChunk(
                    chunk_id=str(uuid.uuid4()),
                    scope="private",
                    base_course_id=None,
                    user_id=user_id,
                    course_id=course_id,
                    document_id=document_id,
                    file_name=c.file_name,
                    page_number=c.page_number,
                    chunk_index=c.chunk_index,
                    content=c.content,
                    embedding=list(c.embedding),
                    metadata=dict(c.metadata),
                )
            )
        return len(chunks)

    def delete_private_vectors(
        self,
        user_id: str,
        course_id: str,
        document_id: Optional[str] = None,
    ) -> int:
        """Deletes ONLY `scope='private'` chunks matching (user_id, course_id[, document_id]). Never touches shared!"""
        if self.mode == "psycopg":
            import psycopg

            with psycopg.connect(self._settings.database_url) as conn:
                with conn.cursor() as cur:
                    if document_id:
                        cur.execute(
                            "DELETE FROM public.document_chunks "
                            "WHERE scope = 'private' AND user_id = %s AND course_id = %s AND document_id = %s",
                            (user_id, course_id, document_id),
                        )
                    else:
                        cur.execute(
                            "DELETE FROM public.document_chunks "
                            "WHERE scope = 'private' AND user_id = %s AND course_id = %s",
                            (user_id, course_id),
                        )
                    deleted = cur.rowcount or 0
                conn.commit()
            return int(deleted)

        if self.mode == "supabase":
            sb = self._get_supabase()
            query = (
                sb.table("document_chunks")
                .delete()
                .eq("scope", "private")
                .eq("user_id", user_id)
                .eq("course_id", course_id)
            )
            if document_id:
                query = query.eq("document_id", document_id)
            res = query.execute()
            return len(res.data or [])

        before = len(self._memory_chunks)
        self._memory_chunks = [
            m
            for m in self._memory_chunks
            if not (
                m.scope == "private"
                and m.user_id == user_id
                and m.course_id == course_id
                and (document_id is None or m.document_id == document_id)
            )
        ]
        return before - len(self._memory_chunks)

    def search(
        self,
        query_embedding: List[float],
        user_id: str,
        course_id: str,
        base_course_id: Optional[str] = None,
        scopes: Optional[List[str]] = None,
        top_k: int = 6,
    ) -> List[RetrievedChunk]:
        """Executes Hybrid RAG vector search enforcing strict security isolation:
        WHERE (scope = 'shared' AND base_course_id = :base_course_id)
           OR (scope = 'private' AND user_id = :user_id AND course_id = :course_id)
        """
        effective_scopes = scopes or ["shared", "private"]
        k = max(1, min(top_k, 30))

        if self.mode == "psycopg":
            import psycopg

            vec_str = _format_pgvector(query_embedding)
            with psycopg.connect(self._settings.database_url) as conn:
                with conn.cursor() as cur:
                    cur.execute(
                        """
                        SELECT
                          id::text,
                          content,
                          1 - (embedding <=> %s::vector) AS similarity,
                          scope,
                          file_name,
                          page_number,
                          document_id::text
                        FROM public.document_chunks
                        WHERE embedding IS NOT NULL
                          AND (
                            (%s = ANY(%s) AND scope = 'shared' AND %s::uuid IS NOT NULL AND base_course_id = %s::uuid)
                            OR
                            (%s = ANY(%s) AND scope = 'private' AND user_id = %s::uuid AND course_id = %s::uuid)
                          )
                        ORDER BY embedding <=> %s::vector
                        LIMIT %s
                        """,
                        (
                            vec_str,
                            "shared",
                            effective_scopes,
                            base_course_id,
                            base_course_id,
                            "private",
                            effective_scopes,
                            user_id,
                            course_id,
                            vec_str,
                            k,
                        ),
                    )
                    rows = cur.fetchall()
            return [
                RetrievedChunk(
                    chunk_id=str(r[0]),
                    content=r[1],
                    similarity=round(float(r[2]), 4),
                    scope=r[3],
                    file_name=r[4],
                    page_number=int(r[5]),
                    document_id=r[6],
                )
                for r in rows
            ]

        if self.mode == "supabase":
            sb = self._get_supabase()
            res = sb.rpc(
                "match_document_chunks",
                {
                    "query_embedding": _format_pgvector(query_embedding),
                    "p_user_id": user_id,
                    "p_course_id": course_id,
                    "p_base_course_id": base_course_id,
                    "p_scopes": effective_scopes,
                    "p_match_count": k,
                },
            ).execute()
            return [
                RetrievedChunk(
                    chunk_id=str(r["chunk_id"]),
                    content=r["content"],
                    similarity=round(float(r.get("similarity", 0.0)), 4),
                    scope=r["scope"],
                    file_name=r["file_name"],
                    page_number=int(r.get("page_number", 1)),
                    document_id=r.get("document_id"),
                )
                for r in (res.data or [])
            ]

        # Memory mode with identical strict isolation rules
        candidates: List[tuple[float, StoredChunk]] = []
        for m in self._memory_chunks:
            allow_shared = (
                "shared" in effective_scopes
                and m.scope == "shared"
                and base_course_id is not None
                and m.base_course_id == base_course_id
            )
            allow_private = (
                "private" in effective_scopes
                and m.scope == "private"
                and m.user_id == user_id
                and m.course_id == course_id
            )
            if not (allow_shared or allow_private):
                continue
            sim = _cosine_similarity(query_embedding, m.embedding)
            candidates.append((sim, m))

        candidates.sort(key=lambda item: item[0], reverse=True)
        return [
            RetrievedChunk(
                chunk_id=m.chunk_id,
                content=m.content,
                similarity=round(float(sim), 4),
                scope=m.scope,
                file_name=m.file_name,
                page_number=m.page_number,
                document_id=m.document_id,
            )
            for sim, m in candidates[:k]
        ]

    def get_private_chunks(
        self,
        user_id: str,
        course_id: str,
        document_ids: Optional[List[str]] = None,
        limit: int = 40,
    ) -> List[RetrievedChunk]:
        """Lists private chunks for a specific user/course (used by AI Merger & Build-from-scratch)."""
        if self.mode == "psycopg":
            import psycopg

            with psycopg.connect(self._settings.database_url) as conn:
                with conn.cursor() as cur:
                    if document_ids:
                        cur.execute(
                            """
                            SELECT id::text, content, scope, file_name, page_number, document_id::text
                            FROM public.document_chunks
                            WHERE scope = 'private' AND user_id = %s::uuid AND course_id = %s::uuid AND document_id = ANY(%s::uuid[])
                            ORDER BY file_name, page_number, chunk_index
                            LIMIT %s
                            """,
                            (user_id, course_id, document_ids, limit),
                        )
                    else:
                        cur.execute(
                            """
                            SELECT id::text, content, scope, file_name, page_number, document_id::text
                            FROM public.document_chunks
                            WHERE scope = 'private' AND user_id = %s AND course_id = %s
                            ORDER BY file_name, page_number, chunk_index
                            LIMIT %s
                            """,
                            (user_id, course_id, limit),
                        )
                    rows = cur.fetchall()
            return [
                RetrievedChunk(
                    chunk_id=str(r[0]),
                    content=r[1],
                    similarity=1.0,
                    scope=r[2],
                    file_name=r[3],
                    page_number=int(r[4]),
                    document_id=r[5],
                )
                for r in rows
            ]

        if self.mode == "supabase":
            sb = self._get_supabase()
            q = (
                sb.table("document_chunks")
                .select("id,content,scope,file_name,page_number,document_id")
                .eq("scope", "private")
                .eq("user_id", user_id)
                .eq("course_id", course_id)
                .order("page_number")
                .limit(limit)
            )
            if document_ids:
                q = q.in_("document_id", document_ids)
            res = q.execute()
            return [
                RetrievedChunk(
                    chunk_id=str(r["id"]),
                    content=r["content"],
                    similarity=1.0,
                    scope=r["scope"],
                    file_name=r["file_name"],
                    page_number=int(r.get("page_number", 1)),
                    document_id=r.get("document_id"),
                )
                for r in (res.data or [])
            ]

        out: List[RetrievedChunk] = []
        id_set = set(document_ids) if document_ids else None
        for m in self._memory_chunks:
            if m.scope == "private" and m.user_id == user_id and m.course_id == course_id:
                if id_set is None or m.document_id in id_set:
                    out.append(
                        RetrievedChunk(
                            chunk_id=m.chunk_id,
                            content=m.content,
                            similarity=1.0,
                            scope="private",
                            file_name=m.file_name,
                            page_number=m.page_number,
                            document_id=m.document_id,
                        )
                    )
        out.sort(key=lambda c: (c.file_name, c.page_number))
        return out[:limit]

    def clear_memory(self) -> None:
        """Test helper to reset in-memory vector store."""
        self._memory_chunks.clear()


def _json_dumps(obj: Any) -> str:
    import json

    return json.dumps(obj, ensure_ascii=False)


_vector_store: Optional[VectorStore] = None


def get_vector_store() -> VectorStore:
    global _vector_store
    if _vector_store is None:
        _vector_store = VectorStore()
    return _vector_store
