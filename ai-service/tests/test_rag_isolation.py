"""Security tests verifying strict `scope='shared'` vs `scope='private'` RAG isolation."""

from app.services.chunker_embedder import DocumentChunk
from app.services.llm_client import deterministic_embedding
from app.services.vector_store import get_vector_store


def _make_chunk(text: str, fname: str, page: int = 1) -> DocumentChunk:
    return DocumentChunk(
        file_name=fname,
        page_number=page,
        chunk_index=0,
        content=text,
        embedding=deterministic_embedding(text),
    )


def test_private_chunks_never_leak_between_users(client, internal_headers):
    store = get_vector_store()
    # Seed shared chunk for GT1
    store.upsert_shared_chunks(
        base_course_id="base-gt1",
        chunks=[_make_chunk("Công thức tích phân từng phần u dv = uv - v du", "shared-gt1.pdf", 4)],
    )
    # Seed private chunk for User A
    store.upsert_private_chunks(
        user_id="user-A",
        course_id="course-A",
        document_id="doc-A",
        chunks=[_make_chunk("Ghi chú bí mật của User A về tích phân từng phần", "notes-A.pdf", 2)],
    )
    # Seed private chunk for User B
    store.upsert_private_chunks(
        user_id="user-B",
        course_id="course-B",
        document_id="doc-B",
        chunks=[_make_chunk("Tài liệu riêng của User B về tích phân từng phần", "notes-B.pdf", 3)],
    )

    # User A searches -> should see shared + User A private, NEVER User B private
    resp_a = client.post(
        "/ai/rag/search",
        headers=internal_headers,
        json={
            "userId": "user-A",
            "courseId": "course-A",
            "baseCourseId": "base-gt1",
            "query": "tích phân từng phần",
            "topK": 10,
        },
    )
    assert resp_a.status_code == 200
    files_a = {c["fileName"] for c in resp_a.json()["chunks"]}
    assert "shared-gt1.pdf" in files_a
    assert "notes-A.pdf" in files_a
    assert "notes-B.pdf" not in files_a

    # User B searches -> NEVER sees User A private
    resp_b = client.post(
        "/ai/rag/search",
        headers=internal_headers,
        json={
            "userId": "user-B",
            "courseId": "course-B",
            "baseCourseId": "base-gt1",
            "query": "tích phân từng phần",
            "topK": 10,
        },
    )
    assert resp_b.status_code == 200
    files_b = {c["fileName"] for c in resp_b.json()["chunks"]}
    assert "shared-gt1.pdf" in files_b
    assert "notes-B.pdf" in files_b
    assert "notes-A.pdf" not in files_b


def test_delete_vectors_only_removes_target_private_scope(client, internal_headers):
    store = get_vector_store()
    store.upsert_shared_chunks(
        base_course_id="base-gt1",
        chunks=[_make_chunk("Shared GT1 formula", "shared-gt1.pdf", 1)],
    )
    store.upsert_private_chunks(
        user_id="user-A",
        course_id="course-A",
        document_id="doc-A1",
        chunks=[_make_chunk("Private A1", "a1.pdf", 1)],
    )
    store.upsert_private_chunks(
        user_id="user-A",
        course_id="course-A",
        document_id="doc-A2",
        chunks=[_make_chunk("Private A2", "a2.pdf", 1)],
    )

    # Delete only doc-A1
    resp = client.request(
        "DELETE",
        "/ai/documents/vectors",
        headers=internal_headers,
        json={"userId": "user-A", "courseId": "course-A", "documentId": "doc-A1"},
    )
    assert resp.status_code == 200
    assert resp.json()["deletedChunkCount"] == 1

    # Verify doc-A2 and shared-gt1.pdf remain intact
    search = client.post(
        "/ai/rag/search",
        headers=internal_headers,
        json={
            "userId": "user-A",
            "courseId": "course-A",
            "baseCourseId": "base-gt1",
            "query": "Shared Private formula",
            "topK": 10,
        },
    )
    files = {c["fileName"] for c in search.json()["chunks"]}
    assert "shared-gt1.pdf" in files
    assert "a2.pdf" in files
    assert "a1.pdf" not in files
