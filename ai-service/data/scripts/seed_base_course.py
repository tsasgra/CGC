"""Seed shared chunks (`scope = 'shared'`) into Supabase `document_chunks` (pgvector).

Reads:
1. Parsed PDF pages from `ai-service/data/parsed_json/{giaitich,daiso}_parsed.json`
2. Canonical enriched sample JSONs from `docs/schema-examples/*.sample.json` (including Giải tích 2)

Chunks by page/topic -> calls Gemini Embedding API (768-dim) -> upserts into `document_chunks`
with `scope = 'shared'`, `base_course_id = <uuid>`, `user_id = NULL`.

Usage:
    python data/scripts/seed_base_course.py --dry-run
    python data/scripts/seed_base_course.py --course GT1
    python data/scripts/seed_base_course.py
"""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path
from typing import Dict, List

SCRIPT_DIR = Path(__file__).resolve().parent
AI_SERVICE_DIR = SCRIPT_DIR.parent.parent
REPO_ROOT = AI_SERVICE_DIR.parent
if str(AI_SERVICE_DIR) not in sys.path:
    sys.path.insert(0, str(AI_SERVICE_DIR))

from app.services.chunker_embedder import DocumentChunk, split_page_into_chunks
from app.services.llm_client import get_llm_client
from app.services.pdf_parser import ParsedPage
from app.services.vector_store import get_vector_store

COURSE_CONFIGS = [
    {
        "code": "GT1",
        "baseCourseId": "11111111-1111-4111-8111-111111111101",
        "parsedFile": AI_SERVICE_DIR / "data" / "parsed_json" / "giaitich_parsed.json",
        "sampleFile": REPO_ROOT / "docs" / "schema-examples" / "giai-tich-1.sample.json",
    },
    {
        "code": "DS",
        "baseCourseId": "11111111-1111-4111-8111-111111111102",
        "parsedFile": AI_SERVICE_DIR / "data" / "parsed_json" / "daiso_parsed.json",
        "sampleFile": REPO_ROOT / "docs" / "schema-examples" / "dai-so.sample.json",
    },
    {
        "code": "GT2",
        "baseCourseId": "11111111-1111-4111-8111-111111111103",
        "parsedFile": None,
        "sampleFile": REPO_ROOT / "docs" / "schema-examples" / "giai-tich-2.sample.json",
    },
]


def build_chunks_for_course(cfg: Dict) -> List[DocumentChunk]:
    chunks: List[DocumentChunk] = []

    # 1. Chunks from parsed original PDFs (if available)
    parsed_path: Path | None = cfg.get("parsedFile")
    if parsed_path and parsed_path.exists():
        parsed_data = json.loads(parsed_path.read_text(encoding="utf-8"))
        for doc in parsed_data.get("documents", []):
            fname = doc["fileName"]
            chapter_folder = doc.get("chapterFolder", "")
            for p in doc.get("pages", []):
                page_obj = ParsedPage(page_number=int(p["pageNumber"]), markdown_latex=p["markdown"])
                page_chunks = split_page_into_chunks(
                    page=page_obj,
                    file_name=fname,
                    extra_metadata={
                        "course_code": cfg["code"],
                        "chapter_folder": chapter_folder,
                        "source_type": "pdf",
                    },
                )
                chunks.extend(page_chunks)

    # 2. Chunks from curated & enriched sample JSON topics (ensures every topic + GT2 has clean KaTeX chunks!)
    sample_path: Path | None = cfg.get("sampleFile")
    if sample_path and sample_path.exists():
        sample_data = json.loads(sample_path.read_text(encoding="utf-8"))
        for ch in sample_data.get("chapters", []):
            for topic in ch.get("topics", []):
                formulas = "\n".join(f"$$ {f} $$" for f in topic.get("keyFormulasLaTeX", []))
                examples = "\n".join(
                    f"Ví dụ: {ex.get('problemLaTeX', '')}\nLời giải: {' '.join(ex.get('stepsLaTeX', []))}\nĐáp số: {ex.get('finalAnswerLaTeX', '')}"
                    for ex in topic.get("workedExamples", [])
                )
                body = (
                    f"## {ch.get('title', '')} — {topic.get('code', '')} {topic.get('title', '')}\n\n"
                    f"{topic.get('summaryMarkdownLaTeX', '')}\n\n"
                    f"{formulas}\n\n"
                    f"{examples}"
                ).strip()
                citations = topic.get("citations") or []
                first_cit = citations[0] if citations else {}
                fname = first_cit.get("fileName") or f"{cfg['code'].lower()}-curated.json"
                page_num = first_cit.get("pageNumber") or 1
                page_obj = ParsedPage(page_number=int(page_num), markdown_latex=body)
                topic_chunks = split_page_into_chunks(
                    page=page_obj,
                    file_name=fname,
                    extra_metadata={
                        "course_code": cfg["code"],
                        "topic_id": topic.get("id"),
                        "topic_code": topic.get("code"),
                        "source_type": first_cit.get("sourceType", "ai_supplemented"),
                    },
                )
                chunks.extend(topic_chunks)

    return chunks


def main() -> None:
    parser = argparse.ArgumentParser(description="Chunk, embed, and upsert base course shared vectors.")
    parser.add_argument("--course", choices=["GT1", "DS", "GT2"], default=None, help="Seed only one course code.")
    parser.add_argument("--dry-run", action="store_true", help="Compute chunks & embeddings without writing to DB.")
    args = parser.parse_args()

    llm = get_llm_client()
    store = get_vector_store()
    print(f"[seed] VectorStore mode={store.mode} | Gemini configured={llm.is_gemini_configured} | dry_run={args.dry_run}")

    selected = [c for c in COURSE_CONFIGS if args.course is None or c["code"] == args.course]
    total_chunks_all = 0

    for cfg in selected:
        chunks = build_chunks_for_course(cfg)
        print(f"[seed] {cfg['code']} ({cfg['baseCourseId']}): built {len(chunks)} chunks")
        if not chunks:
            continue

        embeddings = llm.embed_texts([c.content for c in chunks])
        for chunk, vec in zip(chunks, embeddings):
            chunk.embedding = vec

        dim = len(chunks[0].embedding) if chunks and chunks[0].embedding else 0
        if args.dry_run:
            print(f"[seed] [dry-run] {cfg['code']}: {len(chunks)} chunks ready (embedding_dim={dim})")
        else:
            inserted = store.upsert_shared_chunks(
                base_course_id=cfg["baseCourseId"],
                chunks=chunks,
                replace_existing_for_file=True,
            )
            print(f"[seed] Upserted {inserted} shared chunks for {cfg['code']} (embedding_dim={dim})")
        total_chunks_all += len(chunks)

    print(f"[seed] Completed. Total shared chunks processed: {total_chunks_all}")


if __name__ == "__main__":
    main()
