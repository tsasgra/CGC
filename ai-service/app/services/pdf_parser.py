"""Multi-format Document Parser: PDF (PyMuPDF + LaTeX cleanup), DOCX, Images (Pillow + Gemini Vision), JSON."""

from __future__ import annotations

import io
import json
import logging
import re
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple

import httpx
from pydantic import ValidationError

from app.config import get_settings
from app.schemas.common import SyllabusTree
from app.services.llm_client import get_llm_client

logger = logging.getLogger(__name__)


@dataclass
class ParsedPage:
    page_number: int
    markdown_latex: str
    char_count: int = 0

    def __post_init__(self) -> None:
        if not self.char_count:
            self.char_count = len(self.markdown_latex)


@dataclass
class ParsedDocument:
    file_name: str
    mime_type: str
    page_count: int
    pages: List[ParsedPage] = field(default_factory=list)
    parsed_syllabus_json: Optional[Dict[str, Any]] = None


# Common Unicode math symbols -> LaTeX equivalents when normalizing PDF text
_MATH_UNICODE_REPLACEMENTS: List[Tuple[str, str]] = [
    ("−", "-"),
    ("–", "-"),
    ("×", " \\times "),
    ("·", " \\cdot "),
    ("≤", " \\le "),
    ("≥", " \\ge "),
    ("̸=", " \\ne "),
    ("≠", " \\ne "),
    ("≈", " \\approx "),
    ("∼", " \\sim "),
    ("∞", "\\infty"),
    ("∀", "\\forall "),
    ("∃", "\\exists "),
    ("∈", " \\in "),
    ("∉", " \\notin "),
    ("⊂", " \\subset "),
    ("⇒", " \\implies "),
    ("⇔", " \\iff "),
    ("→", " \\to "),
    ("↦", " \\mapsto "),
    ("∂", "\\partial "),
    ("∫", "\\int "),
    ("∑", "\\sum "),
    ("√", "\\sqrt"),
    ("α", "\\alpha"),
    ("β", "\\beta"),
    ("γ", "\\gamma"),
    ("δ", "\\delta"),
    ("∆", "\\Delta"),
    ("ε", "\\varepsilon"),
    ("θ", "\\theta"),
    ("λ", "\\lambda"),
    ("µ", "\\mu"),
    ("π", "\\pi"),
    ("φ", "\\varphi"),
    ("ϕ", "\\phi"),
    ("ω", "\\omega"),
]

# Boilerplate header/footer lines in HUST CLB Hỗ Trợ Học Tập PDFs
_HEADER_FOOTER_PATTERNS = [
    re.compile(r"^\s*Hỗ trợ sinh viên Bách Khoa\s*$", re.IGNORECASE),
    re.compile(r"^\s*CLB Hỗ Trợ Học Tập\s*$", re.IGNORECASE),
    re.compile(r"^\s*—\s*Biên soạn bởi:.*?—\s*\d*\s*$", re.IGNORECASE),
]


def clean_pdf_page_text_to_markdown(raw_text: str) -> str:
    """Cleans raw PyMuPDF page text into readable Markdown preserving math expressions."""
    lines = raw_text.replace("\r\n", "\n").replace("\r", "\n").split("\n")
    cleaned_lines: List[str] = []

    for line in lines:
        stripped = line.strip()
        if not stripped:
            if cleaned_lines and cleaned_lines[-1] != "":
                cleaned_lines.append("")
            continue
        if any(pat.match(stripped) for pat in _HEADER_FOOTER_PATTERNS):
            continue
        # Remove isolated page number footer
        if re.fullmatch(r"\d{1,3}", stripped):
            continue

        # Promote common section headers to Markdown headings
        if re.match(r"^(CHƯƠNG\s+[IVX0-9]+|BÀI\s+\d+|Bài\s+\d+|I{1,3}V?\.?\s+[A-ZÀ-Ỹ])", stripped):
            cleaned_lines.append(f"## {stripped}")
        elif re.match(r"^(Định nghĩa|Định lý|Tính chất|Công thức|Lưu ý|Ví dụ|Bài tập|Câu|Dạng)\s*\d*\.?", stripped):
            cleaned_lines.append(f"**{stripped}**")
        else:
            cleaned_lines.append(stripped)

    text = "\n".join(cleaned_lines)
    # Collapse excessive blank lines
    text = re.sub(r"\n{3,}", "\n\n", text).strip()
    return text


def normalize_math_unicode(text: str) -> str:
    """Normalizes common Unicode math glyphs for cleaner search & LaTeX prompts."""
    out = text
    for src, dst in _MATH_UNICODE_REPLACEMENTS:
        out = out.replace(src, dst)
    return out


def parse_pdf_bytes(data: bytes, file_name: str, max_pages: Optional[int] = None) -> ParsedDocument:
    """Extracts page-by-page Markdown from PDF bytes using PyMuPDF (fitz)."""
    import pymupdf as fitz  # PyMuPDF

    settings = get_settings()
    limit = max_pages or settings.max_doc_pages

    try:
        doc = fitz.open(stream=data, filetype="pdf")
    except Exception as exc:
        raise ValueError(f"Không thể mở file PDF '{file_name}': {exc}") from exc

    try:
        if doc.needs_pass:
            raise ValueError(f"File PDF '{file_name}' có đặt mật khẩu bảo vệ, không thể trích xuất.")
        total_pages = len(doc)
        if total_pages == 0:
            raise ValueError(f"File PDF '{file_name}' không có trang nào.")
        if total_pages > limit:
            raise ValueError(f"File PDF '{file_name}' có {total_pages} trang, vượt giới hạn {limit} trang.")

        pages: List[ParsedPage] = []
        for idx in range(total_pages):
            page = doc[idx]
            raw = page.get_text("text") or ""
            md = clean_pdf_page_text_to_markdown(raw)

            # If a PDF page looks like a scanned image (very little text), attempt Vision OCR if configured
            if len(md) < 25 and get_llm_client().is_gemini_configured:
                try:
                    pix = page.get_pixmap(dpi=150)
                    md = get_llm_client().ocr_image_to_markdown_latex(
                        image_bytes=pix.tobytes("png"),
                        mime_type="image/png",
                        file_name=f"{file_name}#p{idx + 1}",
                    )
                except Exception as exc:
                    logger.warning("Scanned PDF OCR fallback failed on %s p.%d: %s", file_name, idx + 1, exc)

            if md:
                pages.append(ParsedPage(page_number=idx + 1, markdown_latex=md))

        return ParsedDocument(
            file_name=file_name,
            mime_type="application/pdf",
            page_count=total_pages,
            pages=pages,
        )
    finally:
        doc.close()


def parse_pdf_file(path: Path, max_pages: Optional[int] = None) -> ParsedDocument:
    """Parses a local PDF file from disk."""
    data = path.read_bytes()
    return parse_pdf_bytes(data, file_name=path.name, max_pages=max_pages)


def parse_docx_bytes(data: bytes, file_name: str) -> ParsedDocument:
    """Extracts structured Markdown from DOCX bytes using python-docx."""
    from docx import Document

    try:
        doc = Document(io.BytesIO(data))
    except Exception as exc:
        raise ValueError(f"Không thể đọc file DOCX '{file_name}': {exc}") from exc

    blocks: List[str] = []
    for para in doc.paragraphs:
        txt = para.text.strip()
        if not txt:
            continue
        style_name = (para.style.name or "").lower() if para.style else ""
        if "heading 1" in style_name:
            blocks.append(f"# {txt}")
        elif "heading 2" in style_name:
            blocks.append(f"## {txt}")
        elif "heading 3" in style_name:
            blocks.append(f"### {txt}")
        else:
            blocks.append(txt)

    for table in doc.tables:
        rows_md: List[str] = []
        for r_idx, row in enumerate(table.rows):
            cells = [c.text.strip().replace("\n", " ") for c in row.cells]
            rows_md.append("| " + " | ".join(cells) + " |")
            if r_idx == 0:
                rows_md.append("| " + " | ".join(["---"] * len(cells)) + " |")
        if rows_md:
            blocks.append("\n".join(rows_md))

    # Group paragraphs into virtual pages (~2000 chars per page for clear citations)
    pages: List[ParsedPage] = []
    buf: List[str] = []
    buf_len = 0
    page_num = 1
    for blk in blocks:
        if buf and buf_len + len(blk) > 2000:
            pages.append(ParsedPage(page_number=page_num, markdown_latex="\n\n".join(buf)))
            page_num += 1
            buf = [blk]
            buf_len = len(blk)
        else:
            buf.append(blk)
            buf_len += len(blk)
    if buf:
        pages.append(ParsedPage(page_number=page_num, markdown_latex="\n\n".join(buf)))

    return ParsedDocument(
        file_name=file_name,
        mime_type="application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        page_count=max(1, len(pages)),
        pages=pages,
    )


def parse_image_bytes(data: bytes, file_name: str, mime_type: str = "image/png") -> ParsedDocument:
    """Validates image via Pillow and runs Gemini Vision OCR to Markdown + LaTeX."""
    from PIL import Image

    try:
        with Image.open(io.BytesIO(data)) as img:
            img.verify()
    except Exception as exc:
        raise ValueError(f"File ảnh '{file_name}' không hợp lệ hoặc bị hỏng: {exc}") from exc

    md = get_llm_client().ocr_image_to_markdown_latex(
        image_bytes=data,
        mime_type=mime_type,
        file_name=file_name,
    )
    return ParsedDocument(
        file_name=file_name,
        mime_type=mime_type,
        page_count=1,
        pages=[ParsedPage(page_number=1, markdown_latex=md)],
    )


def parse_json_syllabus_bytes(data: bytes, file_name: str) -> ParsedDocument:
    """Validates JSON syllabus against Pydantic SyllabusTree and extracts text chunks directly (no OCR)."""
    try:
        raw_obj = json.loads(data.decode("utf-8"))
    except Exception as exc:
        raise ValueError(f"File JSON '{file_name}' sai cú pháp JSON: {exc}") from exc

    try:
        tree = SyllabusTree.model_validate(raw_obj)
    except ValidationError as exc:
        raise ValueError(f"File JSON '{file_name}' sai cấu trúc SyllabusTree: {exc.errors()[:3]}") from exc

    if not tree.chapters:
        raise ValueError(f"File JSON '{file_name}' cần có ít nhất 1 chương trong `chapters`.")

    pages: List[ParsedPage] = []
    for ch_idx, ch in enumerate(tree.chapters, start=1):
        lines = [f"## {ch.title}"]
        for topic in ch.topics:
            lines.append(f"### {topic.code} {topic.title}")
            extra = topic.model_extra or {}
            if extra.get("summaryMarkdownLaTeX"):
                lines.append(str(extra["summaryMarkdownLaTeX"]))
            if extra.get("keyFormulasLaTeX"):
                formulas = "\n".join(f"$$ {f} $$" for f in extra["keyFormulasLaTeX"])
                lines.append(formulas)
        pages.append(ParsedPage(page_number=ch_idx, markdown_latex="\n\n".join(lines)))

    return ParsedDocument(
        file_name=file_name,
        mime_type="application/json",
        page_count=len(tree.chapters),
        pages=pages,
        parsed_syllabus_json=tree.model_dump(exclude_none=True),
    )


def download_file_bytes(file_url: str, max_bytes: Optional[int] = None) -> bytes:
    """Downloads document bytes from HTTP(S) URL or reads local `file://` / filesystem path."""
    settings = get_settings()
    limit = max_bytes or settings.max_doc_size_bytes

    if file_url.startswith("file://"):
        local = Path(file_url.replace("file:///", "").replace("file://", ""))
        data = local.read_bytes()
    elif Path(file_url).exists() and Path(file_url).is_file():
        data = Path(file_url).read_bytes()
    elif file_url.startswith(("http://", "https://")):
        with httpx.Client(timeout=45.0, follow_redirects=True) as client:
            resp = client.get(file_url)
            resp.raise_for_status()
            data = resp.content
    else:
        raise ValueError(f"URL hoặc đường dẫn tài liệu không hợp lệ: {file_url}")

    if len(data) > limit:
        raise ValueError(f"Dung lượng tệp vượt quá giới hạn {limit // (1024 * 1024)}MB.")
    return data


def parse_document_bytes(data: bytes, file_name: str, mime_type: str) -> ParsedDocument:
    """Dispatches parsing across PDF, DOCX, Image, and JSON formats."""
    lower_name = file_name.lower()
    lower_mime = (mime_type or "").lower()

    if lower_mime == "application/json" or lower_name.endswith(".json"):
        return parse_json_syllabus_bytes(data, file_name)
    if lower_mime == "application/pdf" or lower_name.endswith(".pdf"):
        return parse_pdf_bytes(data, file_name)
    if (
        "wordprocessingml" in lower_mime
        or lower_mime == "application/msword"
        or lower_name.endswith(".docx")
    ):
        return parse_docx_bytes(data, file_name)
    if lower_mime.startswith("image/") or lower_name.endswith((".png", ".jpg", ".jpeg", ".webp")):
        effective_mime = lower_mime if lower_mime.startswith("image/") else "image/png"
        return parse_image_bytes(data, file_name, mime_type=effective_mime)

    raise ValueError(f"Định dạng file không được hỗ trợ: {file_name} ({mime_type})")
