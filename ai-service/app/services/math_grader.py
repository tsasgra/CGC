"""Mathematical Grading Service: Deterministic MCQ/True-False + SymPy Algebraic Equivalence + Gemini Fallback."""

from __future__ import annotations

import logging
import re
from typing import Any, Dict, List, Optional, Set, Tuple

import sympy as sp
from pydantic import BaseModel
from sympy.parsing.sympy_parser import (
    convert_xor,
    implicit_multiplication_application,
    parse_expr,
    standard_transformations,
)

from app.schemas.assessments import (
    ChapterGapReport,
    GradeAssessmentRequest,
    GradeAssessmentResponse,
    GradedItem,
)
from app.schemas.common import QuestionCitation, QuestionWithAnswer, UserAnswer
from app.schemas.diagnostic import (
    DiagnosticEvaluateRequest,
    DiagnosticEvaluateResponse,
    TopicEvaluation,
)
from app.services.llm_client import get_llm_client

logger = logging.getLogger(__name__)

_TRANSFORMATIONS = standard_transformations + (
    implicit_multiplication_application,
    convert_xor,
)


def normalize_math_text(raw: Any) -> str:
    """Normalizes LaTeX / Unicode / whitespace for fast deterministic comparison."""
    if raw is None:
        return ""
    s = str(raw).strip()
    s = re.sub(r"^\$+|\$+$", "", s)
    s = re.sub(r"\\left|\\right|\\displaystyle", "", s)
    s = re.sub(r"\\[,;:!]|\\quad|\\qquad", "", s)
    s = s.replace("−", "-").replace("–", "-").replace("—", "-")
    s = s.replace("{,}", ".")
    s = re.sub(r"\s+", "", s)
    return s.lower()


def latex_to_sympy_string(expr_str: str) -> str:
    """Converts common KaTeX/LaTeX math expressions into SymPy-parseable syntax."""
    s = str(expr_str or "").strip()
    s = re.sub(r"^\$+|\$+$", "", s).strip()
    # Strip leading variable assignment like "y' = ..." or "L = ..." or "I = ..."
    if "=" in s and not any(op in s for op in ["<=", ">=", "!=", "\\le", "\\ge", "\\ne"]):
        parts = s.split("=")
        if len(parts) == 2 and len(parts[0].strip()) <= 8:
            s = parts[1].strip()

    s = re.sub(r"\\left|\\right|\\displaystyle", "", s)
    s = re.sub(r"\\[,;:!]|\\quad|\\qquad", " ", s)
    s = s.replace("−", "-").replace("–", "-").replace("·", "*").replace("\\cdot", "*").replace("\\times", "*")
    s = s.replace("{,}", ".")
    s = s.replace("\\pi", " pi ").replace("π", " pi ")
    s = s.replace("\\infty", " oo ").replace("∞", " oo ")
    s = s.replace("\\ln", " log ")
    s = s.replace("\\sin", " sin ").replace("\\cos", " cos ").replace("\\tan", " tan ").replace("\\cot", " cot ")
    s = s.replace("\\arcsin", " asin ").replace("\\arccos", " acos ").replace("\\arctan", " atan ")
    s = s.replace("\\exp", " exp ")

    # Convert \frac{a}{b} -> ((a)/(b)) iteratively to support nested fractions
    frac_pattern = re.compile(r"\\frac\{([^{}]+)\}\{([^{}]+)\}")
    for _ in range(5):
        new_s = frac_pattern.sub(r"((\1)/(\2))", s)
        if new_s == s:
            break
        s = new_s

    # Convert \sqrt{a} -> sqrt(a)
    sqrt_pattern = re.compile(r"\\sqrt\{([^{}]+)\}")
    for _ in range(5):
        new_s = sqrt_pattern.sub(r"sqrt(\1)", s)
        if new_s == s:
            break
        s = new_s

    # Convert e^{...} -> exp(...)
    s = re.sub(r"\be\^\{([^{}]+)\}", r"exp(\1)", s)
    s = re.sub(r"\be\^([a-zA-Z0-9_]+)", r"exp(\1)", s)
    # Replace remaining LaTeX braces with parentheses
    s = s.replace("{", "(").replace("}", ")")
    # Convert space-applied functions like "cos x" or "sin 2x" -> "cos(x)", "sin(2x)"
    s = re.sub(
        r"\b(sin|cos|tan|cot|asin|acos|atan|log|exp)\s+([a-zA-Z0-9_]+(?:\^[a-zA-Z0-9_]+)?)",
        r"\1(\2)",
        s,
    )
    # Normalize Vietnamese comma decimal only when strictly between digits
    s = re.sub(r"(\d),(\d)", r"\1.\2", s)
    # Remove trailing "+ C" integration constant if both expressions use it (handled separately)
    return s.strip()


def _try_parse_sympy(expr_str: str) -> Optional[sp.Expr]:
    sym_str = latex_to_sympy_string(expr_str)
    if not sym_str:
        return None
    local_dict = {
        "e": sp.E,
        "pi": sp.pi,
        "oo": sp.oo,
        "ln": sp.log,
        "log": sp.log,
        "sin": sp.sin,
        "cos": sp.cos,
        "tan": sp.tan,
        "cot": sp.cot,
        "asin": sp.asin,
        "acos": sp.acos,
        "atan": sp.atan,
        "sqrt": sp.sqrt,
        "exp": sp.exp,
        "abs": sp.Abs,
    }
    try:
        return parse_expr(sym_str, local_dict=local_dict, transformations=_TRANSFORMATIONS)
    except Exception:
        return None


def are_math_expressions_equivalent(user_expr: str, expected_expr: str) -> Optional[bool]:
    """Uses SymPy symbolic simplification + numeric probing to verify algebraic equivalence.
    Returns True/False when parseable, or None if expressions cannot be parsed by SymPy.
    """
    e1 = _try_parse_sympy(user_expr)
    e2 = _try_parse_sympy(expected_expr)
    if e1 is None or e2 is None:
        return None

    try:
        diff = sp.simplify(e1 - e2)
        if diff == 0:
            return True
        # Expand & trigsimp check
        if sp.simplify(sp.expand(e1 - e2)) == 0:
            return True
        if sp.trigsimp(e1 - e2) == 0:
            return True

        # Numerical verification at multiple safe test points for expressions with free symbols
        free_syms = sorted(list((e1 - e2).free_symbols), key=lambda sym: sym.name)
        if not free_syms:
            val = complex(diff.evalf())
            return abs(val) < 1e-6

        test_values = [0.37, 0.73, 1.29, 2.11]
        matched_points = 0
        for val_idx, base_val in enumerate(test_values):
            subs = {sym: base_val + 0.17 * i for i, sym in enumerate(free_syms)}
            try:
                num_diff = complex((e1 - e2).evalf(subs=subs))
                if abs(num_diff) > 1e-5:
                    return False
                matched_points += 1
            except Exception:
                continue
        if matched_points >= 2:
            return True
        return False
    except Exception as exc:
        logger.debug("SymPy equivalence check failed: %s", exc)
        return None


class _LLMGradeDecision(BaseModel):
    isCorrect: bool
    reason: str = ""


def _llm_math_equivalence_fallback(prompt: str, user_answer: str, expected_answer: str) -> bool:
    llm = get_llm_client()
    if not llm.is_ready:
        return False
    eval_prompt = (
        f"Câu hỏi toán học: {prompt}\n"
        f"Đáp án chuẩn: {expected_answer}\n"
        f"Câu trả lời của sinh viên: {user_answer}\n"
        "Hai biểu thức/câu trả lời này có tương đương về mặt toán học không? Trả về JSON {isCorrect, reason}."
    )
    res = llm.generate_structured(
        prompt=eval_prompt,
        response_model=_LLMGradeDecision,
        temperature=0.0,
        fallback_fn=lambda: _LLMGradeDecision(isCorrect=False, reason="Offline fallback"),
    )
    return bool(res.isCorrect)


def grade_single_question(question: QuestionWithAnswer, user_answer: Any) -> bool:
    """Grades MCQ, True/False deterministically, and fill_blank with SymPy (fallback Gemini)."""
    if user_answer is None or str(user_answer).strip() == "":
        return False

    expected = question.correctAnswerLaTeX or ""
    norm_user = normalize_math_text(user_answer)
    norm_expected = normalize_math_text(expected)
    if not norm_expected:
        return False
    if norm_user == norm_expected:
        return True

    # MCQ letter ("A".."F") or 0-based index support
    if question.type == "mcq" and question.optionsLaTeX:
        upper = str(user_answer).strip().upper()
        letters = ["A", "B", "C", "D", "E", "F"]
        if upper in letters:
            idx = letters.index(upper)
            if idx < len(question.optionsLaTeX):
                return normalize_math_text(question.optionsLaTeX[idx]) == norm_expected
        try:
            num_idx = int(str(user_answer).strip())
            if 0 <= num_idx < len(question.optionsLaTeX):
                return normalize_math_text(question.optionsLaTeX[num_idx]) == norm_expected
        except ValueError:
            pass

    # True / False Vietnamese + English equivalence
    if question.type == "true_false":
        truthy = {"true", "đúng", "dung", "yes", "1", "a"}
        falsy = {"false", "sai", "no", "0", "b"}
        if norm_expected in truthy and norm_user in truthy:
            return True
        if norm_expected in falsy and norm_user in falsy:
            return True
        return False

    # Fill-in-the-blank: SymPy symbolic equivalence -> Gemini fallback
    if question.type == "fill_blank":
        sym_eq = are_math_expressions_equivalent(str(user_answer), expected)
        if sym_eq is not None:
            return sym_eq
        return _llm_math_equivalence_fallback(question.promptLaTeX, str(user_answer), expected)

    return False


def grade_assessment(req: GradeAssessmentRequest) -> GradeAssessmentResponse:
    """Grades Micro-quiz, Chapter Checkpoint, or Final Checkpoint with Readiness Score & Gap Report."""
    answer_map: Dict[str, Any] = {str(a.questionId): a.answer for a in req.userAnswers}
    meta_map = {str(m.topicId): m for m in req.topicMetadata}

    correct_count = 0
    weak_topic_ids: List[str] = []
    weak_topic_set: Set[str] = set()
    chapter_stats: Dict[str, Dict[str, Any]] = {}
    graded_items: List[GradedItem] = []

    weighted_total = 0.0
    weighted_correct = 0.0

    for q in req.questions:
        user_ans = answer_map.get(str(q.id))
        is_correct = grade_single_question(q, user_ans)
        if is_correct:
            correct_count += 1
        elif q.topicId and q.topicId not in weak_topic_set:
            weak_topic_set.add(q.topicId)
            weak_topic_ids.append(q.topicId)

        meta = meta_map.get(str(q.topicId)) if q.topicId else None
        weight = 1.25 if (meta and meta.isExamFocus) else 1.0
        weighted_total += weight
        if is_correct:
            weighted_correct += weight

        ch_id = q.chapterId or (meta.chapterId if meta else None)
        if ch_id:
            stat = chapter_stats.setdefault(
                ch_id,
                {"chapterId": ch_id, "total": 0, "correct": 0, "weakTopics": []},
            )
            stat["total"] += 1
            if is_correct:
                stat["correct"] += 1
            elif q.topicId and q.topicId not in stat["weakTopics"]:
                stat["weakTopics"].append(q.topicId)

        graded_items.append(
            GradedItem(
                questionId=q.id,
                topicId=q.topicId,
                isCorrect=is_correct,
                correctAnswerLaTeX=q.correctAnswerLaTeX,
                explanationLaTeX=q.explanationLaTeX
                or "Xem lại định nghĩa, công thức trọng tâm và ví dụ minh họa của chủ đề này.",
                sourceCitation=q.sourceCitation,
            )
        )

    total = len(req.questions) or 1
    score_percent = round((correct_count / total) * 100)
    is_final = req.assessmentType == "final_checkpoint"

    readiness_score: Optional[int] = None
    gap_report: Optional[List[ChapterGapReport]] = None

    if is_final:
        readiness_score = round((weighted_correct / weighted_total) * 100) if weighted_total > 0 else score_percent
        gap_report = []
        for ch_id, st in chapter_stats.items():
            mastery = round((st["correct"] / st["total"]) * 100) if st["total"] > 0 else 0
            if mastery >= 80:
                rec = "Bạn đã nắm vững chương này, chỉ cần ôn lướt lại các công thức trọng tâm trước ngày thi."
            elif mastery >= 50:
                rec = "Kiến thức chương này ở mức trung bình — nên ôn kỹ lại các chủ đề làm sai và luyện thêm bài tập phân dạng."
            else:
                rec = "Chương này còn lỗ hổng lớn — ưu tiên tạo lộ trình ôn tập lại từ lý thuyết và ví dụ minh họa."
            gap_report.append(
                ChapterGapReport(
                    chapterId=ch_id,
                    masteryPercent=mastery,
                    weakTopics=st["weakTopics"],
                    recommendationLaTeX=rec,
                )
            )

    return GradeAssessmentResponse(
        scorePercent=score_percent,
        readinessScore=readiness_score,
        gradedItems=graded_items,
        weakTopicIds=weak_topic_ids,
        gapReportByChapter=gap_report,
        aiGenerated=True,
    )


def evaluate_diagnostic(req: DiagnosticEvaluateRequest) -> DiagnosticEvaluateResponse:
    """Grades Diagnostic attempt and classifies each topic into strong | has_gap | unknown."""
    graded = grade_assessment(
        GradeAssessmentRequest(
            assessmentType="micro_quiz",
            questions=req.questions,
            userAnswers=req.userAnswers,
        )
    )

    by_topic: Dict[str, Dict[str, Any]] = {}
    for item in graded.gradedItems:
        if not item.topicId:
            continue
        entry = by_topic.setdefault(
            item.topicId,
            {"total": 0, "correct": 0, "citations": []},
        )
        entry["total"] += 1
        if item.isCorrect:
            entry["correct"] += 1
        if item.sourceCitation:
            entry["citations"].append(item.sourceCitation)

    evaluations: List[TopicEvaluation] = []
    for topic_id, st in by_topic.items():
        pct = round((st["correct"] / st["total"]) * 100, 1) if st["total"] > 0 else 0.0
        if pct >= 80:
            cls = "strong"
            gap = None
        elif pct >= 40:
            cls = "has_gap"
            gap = "Bạn đã nắm một phần nhưng còn hổng công thức hoặc điều kiện áp dụng — nên ôn lại ví dụ minh họa và làm lại kiểm tra nhanh."
        else:
            cls = "unknown"
            gap = "Chưa nắm vững kiến thức nền của chủ đề này — nên học đầy đủ theo lộ trình từ đầu."

        refer_sources = st["citations"] or [
            QuestionCitation(sourceLabel="Tài liệu môn học", fileName="tailieu.pdf", pageNumber=1)
        ]
        evaluations.append(
            TopicEvaluation(
                topicId=topic_id,
                classification=cls,
                scorePercent=pct,
                gapSummaryLaTeX=gap,
                referSources=refer_sources,
            )
        )

    return DiagnosticEvaluateResponse(
        overallScore=float(graded.scorePercent),
        topicEvaluations=evaluations,
        aiGenerated=True,
    )
