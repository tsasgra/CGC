"""Validates Role-2 sample course JSON files in `docs/schema-examples/`.

Checks:
1. Schema completeness matching `ROLE_2_AI_PDF.md` & `supabase/seed/seed_base_courses.js`.
2. KaTeX-safe LaTeX checks (balanced `$`, balanced `{}` braces, no forbidden macros).
3. Prerequisite DAG integrity (every prerequisite ID exists and graph has no cycles).
4. Quiz quality (3+ micro-quiz items per topic, non-empty hintLaTeX & explanationLaTeX, valid MCQ option match).
5. Citation audit (`sourceType: "pdf"` file names verified against `tailieu/`).

Usage:
    python data/scripts/validate_samples.py
"""

from __future__ import annotations

import json
import re
import sys
from pathlib import Path
from typing import Dict, List, Set

SCRIPT_DIR = Path(__file__).resolve().parent
AI_SERVICE_DIR = SCRIPT_DIR.parent.parent
REPO_ROOT = AI_SERVICE_DIR.parent

SAMPLE_FILES = [
    REPO_ROOT / "docs" / "schema-examples" / "giai-tich-1.sample.json",
    REPO_ROOT / "docs" / "schema-examples" / "dai-so.sample.json",
    REPO_ROOT / "docs" / "schema-examples" / "giai-tich-2.sample.json",
]

FORBIDDEN_LATEX = [r"\newcommand", r"\def\\", r"\usepackage", r"\begin{tikzpicture}"]


def check_katex_string(text: str, field_path: str, errors: List[str], is_raw_formula: bool = False) -> None:
    if not isinstance(text, str):
        return
    # Check balanced braces (ignoring escaped \{ \})
    unescaped = re.sub(r"\\[{}$]", "", text)
    depth = 0
    for ch in unescaped:
        if ch == "{":
            depth += 1
        elif ch == "}":
            depth -= 1
            if depth < 0:
                errors.append(f"{field_path}: unmatched '}}' in LaTeX")
                break
    if depth != 0:
        errors.append(f"{field_path}: unbalanced '{{}}' braces (depth={depth})")

    if is_raw_formula:
        if text.strip().startswith("$") or text.strip().endswith("$"):
            errors.append(f"{field_path}: keyFormulasLaTeX should not be wrapped in '$'")
    else:
        # Check even count of inline $ delimiters (strip $$ first)
        no_block = unescaped.replace("$$", "")
        if no_block.count("$") % 2 != 0:
            errors.append(f"{field_path}: odd number of '$' math delimiters")

    for bad in FORBIDDEN_LATEX:
        if bad in text:
            errors.append(f"{field_path}: forbidden non-KaTeX macro '{bad}'")


def collect_tailieu_filenames() -> Set[str]:
    tailieu = REPO_ROOT / "tailieu"
    if not tailieu.exists():
        return set()
    return {p.name for p in tailieu.rglob("*.pdf")}


def validate_course_file(path: Path, valid_pdfs: Set[str]) -> List[str]:
    errors: List[str] = []
    if not path.exists():
        return [f"Missing file: {path}"]

    data = json.loads(path.read_text(encoding="utf-8"))
    for key in ("id", "code", "title", "symbol", "accentColor", "chapters"):
        if not data.get(key):
            errors.append(f"{path.name}: missing required top-level field '{key}'")

    chapters = data.get("chapters") or []
    all_topic_ids: Set[str] = set()
    prereq_graph: Dict[str, List[str]] = {}
    pdf_cit_count = 0
    ai_cit_count = 0
    total_topics = 0
    total_quizzes = 0

    for ch in chapters:
        for t in ch.get("topics", []):
            tid = t.get("id")
            if not tid:
                errors.append(f"{path.name}: topic missing id ({t.get('title')})")
                continue
            if tid in all_topic_ids:
                errors.append(f"{path.name}: duplicate topic id '{tid}'")
            all_topic_ids.add(tid)

    for ch in chapters:
        for t in ch.get("topics", []):
            total_topics += 1
            tid = t.get("id", "unknown")
            prereq_graph[tid] = list(t.get("prerequisites") or [])

            for pre in prereq_graph[tid]:
                if pre not in all_topic_ids:
                    errors.append(f"{path.name} [{tid}]: unknown prerequisite '{pre}'")

            if not t.get("summaryMarkdownLaTeX"):
                errors.append(f"{path.name} [{tid}]: empty summaryMarkdownLaTeX")
            check_katex_string(t.get("summaryMarkdownLaTeX", ""), f"{tid}.summaryMarkdownLaTeX", errors)

            formulas = t.get("keyFormulasLaTeX") or []
            if not formulas:
                errors.append(f"{path.name} [{tid}]: missing keyFormulasLaTeX")
            for idx, f in enumerate(formulas):
                check_katex_string(f, f"{tid}.keyFormulasLaTeX[{idx}]", errors, is_raw_formula=True)

            examples = t.get("workedExamples") or []
            if not examples:
                errors.append(f"{path.name} [{tid}]: missing workedExamples")
            for idx, ex in enumerate(examples):
                check_katex_string(ex.get("problemLaTeX", ""), f"{tid}.workedExamples[{idx}].problemLaTeX", errors)
                for s_idx, step in enumerate(ex.get("stepsLaTeX") or []):
                    check_katex_string(step, f"{tid}.workedExamples[{idx}].stepsLaTeX[{s_idx}]", errors)
                check_katex_string(ex.get("finalAnswerLaTeX", ""), f"{tid}.workedExamples[{idx}].finalAnswerLaTeX", errors)

            citations = t.get("citations") or []
            if not citations:
                errors.append(f"{path.name} [{tid}]: missing citations")
            for c_idx, cit in enumerate(citations):
                stype = cit.get("sourceType")
                if stype == "pdf":
                    pdf_cit_count += 1
                    fname = cit.get("fileName", "")
                    if valid_pdfs and fname not in valid_pdfs:
                        errors.append(f"{path.name} [{tid}].citations[{c_idx}]: PDF fileName not found in tailieu/: '{fname}'")
                    if not cit.get("pageNumber"):
                        errors.append(f"{path.name} [{tid}].citations[{c_idx}]: PDF citation missing pageNumber")
                elif stype == "ai_supplemented":
                    ai_cit_count += 1
                else:
                    errors.append(f"{path.name} [{tid}].citations[{c_idx}]: invalid sourceType '{stype}'")

            quizzes = t.get("sampleMicroQuiz") or []
            if len(quizzes) < 3:
                errors.append(f"{path.name} [{tid}]: expected >= 3 micro-quiz items, found {len(quizzes)}")
            total_quizzes += len(quizzes)
            for q_idx, q in enumerate(quizzes):
                qp = f"{tid}.sampleMicroQuiz[{q_idx}]"
                check_katex_string(q.get("promptLaTeX", ""), f"{qp}.promptLaTeX", errors)
                check_katex_string(q.get("hintLaTeX", ""), f"{qp}.hintLaTeX", errors)
                check_katex_string(q.get("explanationLaTeX", ""), f"{qp}.explanationLaTeX", errors)
                if not q.get("hintLaTeX"):
                    errors.append(f"{qp}: missing mandatory hintLaTeX")
                if not q.get("explanationLaTeX"):
                    errors.append(f"{qp}: missing explanationLaTeX")
                qtype = q.get("type", "mcq")
                opts = q.get("optionsLaTeX") or []
                ans = q.get("correctAnswerLaTeX")
                if qtype in ("mcq", "true_false"):
                    if ans not in opts:
                        errors.append(f"{qp}: correctAnswerLaTeX '{ans}' not in optionsLaTeX {opts}")
                    for o_idx, opt in enumerate(opts):
                        check_katex_string(opt, f"{qp}.optionsLaTeX[{o_idx}]", errors)

    # Check DAG cycles via DFS
    state: Dict[str, int] = {}  # 0=unvisited, 1=visiting, 2=done

    def dfs(node: str) -> bool:
        state[node] = 1
        for nxt in prereq_graph.get(node, []):
            if state.get(nxt, 0) == 1:
                return True
            if state.get(nxt, 0) == 0 and dfs(nxt):
                return True
        state[node] = 2
        return False

    for tid in prereq_graph:
        if state.get(tid, 0) == 0 and dfs(tid):
            errors.append(f"{path.name}: prerequisite cycle detected involving '{tid}'")

    print(
        f"[validate] {path.name}: {len(chapters)} chapters, {total_topics} topics, "
        f"{total_quizzes} micro-quiz questions, citations(pdf={pdf_cit_count}, ai_supplemented={ai_cit_count}), "
        f"errors={len(errors)}"
    )
    return errors


def main() -> None:
    valid_pdfs = collect_tailieu_filenames()
    all_errors: List[str] = []
    for path in SAMPLE_FILES:
        all_errors.extend(validate_course_file(path, valid_pdfs))

    if all_errors:
        print("\nValidation FAILED:")
        for e in all_errors:
            print(f"  - {e}")
        sys.exit(1)

    print("\nAll sample course JSON files passed schema, KaTeX, DAG, quiz, and citation validation!")


if __name__ == "__main__":
    main()
