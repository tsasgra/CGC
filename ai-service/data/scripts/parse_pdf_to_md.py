"""Parse all PDFs in `tailieu/` into page-preserving Markdown + JSON artifacts.

Features:
- Scans `tailieu/giaitich/` and `tailieu/daiso/` recursively.
- Computes SHA-256 hashes to detect and flag exact duplicate PDFs (e.g., duplicate GT1 Ch2 files).
- Extracts page-by-page cleaned Markdown preserving page numbers via `app.services.pdf_parser`.
- Writes per-course JSON + per-document Markdown + a global `manifest.json` under `ai-service/data/parsed_json/`.

Usage:
    python data/scripts/parse_pdf_to_md.py
    python data/scripts/parse_pdf_to_md.py --tailieu-dir ../tailieu --out-dir data/parsed_json
"""

from __future__ import annotations

import argparse
import hashlib
import json
import sys
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, List

# Ensure `ai-service/` is on sys.path
SCRIPT_DIR = Path(__file__).resolve().parent
AI_SERVICE_DIR = SCRIPT_DIR.parent.parent
REPO_ROOT = AI_SERVICE_DIR.parent
if str(AI_SERVICE_DIR) not in sys.path:
    sys.path.insert(0, str(AI_SERVICE_DIR))

from app.services.pdf_parser import parse_pdf_file

COURSE_MAPPING: Dict[str, Dict[str, str]] = {
    "giaitich": {
        "code": "GT1",
        "baseCourseId": "11111111-1111-4111-8111-111111111101",
        "title": "Giải tích 1",
    },
    "daiso": {
        "code": "DS",
        "baseCourseId": "11111111-1111-4111-8111-111111111102",
        "title": "Đại số",
    },
}


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for block in iter(lambda: f.read(65536), b""):
            h.update(block)
    return h.hexdigest()


def parse_course_folder(course_key: str, folder: Path, md_out_root: Path) -> Dict[str, Any]:
    meta = COURSE_MAPPING[course_key]
    pdf_files = sorted(folder.rglob("*.pdf"))
    seen_hashes: Dict[str, str] = {}

    documents: List[Dict[str, Any]] = []
    duplicates: List[Dict[str, str]] = []
    total_pages = 0

    for pdf_path in pdf_files:
        rel_path = pdf_path.relative_to(folder).as_posix()
        chapter_folder = pdf_path.parent.name
        file_hash = sha256_file(pdf_path)

        if file_hash in seen_hashes:
            duplicates.append(
                {
                    "file": rel_path,
                    "duplicateOf": seen_hashes[file_hash],
                    "sha256": file_hash,
                }
            )
            continue
        seen_hashes[file_hash] = rel_path

        parsed = parse_pdf_file(pdf_path, max_pages=500)
        total_pages += parsed.page_count

        # Write readable Markdown file with explicit page markers
        md_dir = md_out_root / course_key / chapter_folder
        md_dir.mkdir(parents=True, exist_ok=True)
        md_path = md_dir / f"{pdf_path.stem}.md"
        md_blocks = [
            f"# {pdf_path.name}",
            f"- Course: {meta['title']} ({meta['code']})",
            f"- Chapter Folder: `{chapter_folder}`",
            f"- Total Pages: {parsed.page_count}",
            "",
        ]
        for p in parsed.pages:
            md_blocks.append(f"<!-- PAGE {p.page_number} -->")
            md_blocks.append(f"### Trang {p.page_number}\n")
            md_blocks.append(p.markdown_latex)
            md_blocks.append("")
        md_path.write_text("\n".join(md_blocks), encoding="utf-8")

        documents.append(
            {
                "fileName": pdf_path.name,
                "relativePath": f"{course_key}/{rel_path}",
                "chapterFolder": chapter_folder,
                "sha256": file_hash,
                "sizeBytes": pdf_path.stat().st_size,
                "pageCount": parsed.page_count,
                "extractedPages": len(parsed.pages),
                "pages": [
                    {
                        "pageNumber": p.page_number,
                        "charCount": p.char_count,
                        "markdown": p.markdown_latex,
                    }
                    for p in parsed.pages
                ],
            }
        )

    return {
        "courseKey": course_key,
        "code": meta["code"],
        "baseCourseId": meta["baseCourseId"],
        "title": meta["title"],
        "uniqueDocumentsCount": len(documents),
        "duplicateFilesSkipped": duplicates,
        "totalPages": total_pages,
        "documents": documents,
    }


def main() -> None:
    parser = argparse.ArgumentParser(description="Parse all PDFs in tailieu/ to Markdown & JSON.")
    parser.add_argument(
        "--tailieu-dir",
        type=Path,
        default=REPO_ROOT / "tailieu",
        help="Path to tailieu/ directory containing giaitich/ and daiso/.",
    )
    parser.add_argument(
        "--out-dir",
        type=Path,
        default=AI_SERVICE_DIR / "data" / "parsed_json",
        help="Output directory for parsed JSON & Markdown artifacts.",
    )
    args = parser.parse_args()

    out_dir: Path = args.out_dir
    out_dir.mkdir(parents=True, exist_ok=True)
    md_out_root = out_dir / "markdown"

    manifest: Dict[str, Any] = {
        "generatedAt": datetime.now(timezone.utc).isoformat(),
        "sourceRoot": str(args.tailieu_dir),
        "courses": {},
    }

    for course_key in COURSE_MAPPING:
        course_dir = args.tailieu_dir / course_key
        if not course_dir.exists():
            print(f"[warn] Missing course folder: {course_dir}")
            continue
        print(f"[parse] Parsing course '{course_key}' from {course_dir} ...")
        course_payload = parse_course_folder(course_key, course_dir, md_out_root)
        out_file = out_dir / f"{course_key}_parsed.json"
        out_file.write_text(json.dumps(course_payload, ensure_ascii=False, indent=2), encoding="utf-8")

        manifest["courses"][course_key] = {
            "code": course_payload["code"],
            "baseCourseId": course_payload["baseCourseId"],
            "title": course_payload["title"],
            "uniqueDocuments": course_payload["uniqueDocumentsCount"],
            "duplicatesSkipped": len(course_payload["duplicateFilesSkipped"]),
            "totalPages": course_payload["totalPages"],
            "parsedJsonFile": out_file.name,
            "documentsSummary": [
                {
                    "chapterFolder": d["chapterFolder"],
                    "fileName": d["fileName"],
                    "pageCount": d["pageCount"],
                }
                for d in course_payload["documents"]
            ],
        }
        print(
            f"[parse] Done {course_payload['title']}: "
            f"{course_payload['uniqueDocumentsCount']} unique PDFs, "
            f"{len(course_payload['duplicateFilesSkipped'])} duplicate skipped, "
            f"{course_payload['totalPages']} total pages -> {out_file.name}"
        )

    manifest_file = out_dir / "manifest.json"
    manifest_file.write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"[parse] Wrote manifest to {manifest_file}")


if __name__ == "__main__":
    main()
