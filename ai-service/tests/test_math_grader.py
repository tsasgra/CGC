"""Unit tests for SymPy algebraic equivalence and assessment grading."""

from app.schemas.assessments import GradeAssessmentRequest, TopicMetadataItem
from app.schemas.common import QuestionCitation, QuestionWithAnswer, UserAnswer
from app.services.math_grader import (
    are_math_expressions_equivalent,
    grade_assessment,
    grade_single_question,
)


def test_sympy_algebraic_equivalence_positive_cases():
    assert are_math_expressions_equivalent("x^2 + 1", "1 + x^2") is True
    assert are_math_expressions_equivalent(r"\frac{2x}{2}", "x") is True
    assert are_math_expressions_equivalent(r"\cos x - x\sin x", "-x*sin(x) + cos(x)") is True
    assert are_math_expressions_equivalent("(x - 1)*e^x", "x*e^x - e^x") is True
    assert are_math_expressions_equivalent(r"\frac{1}{2}", "0.5") is True
    assert are_math_expressions_equivalent(r"3x^2 + 2", "2 + 3*x**2") is True


def test_sympy_algebraic_equivalence_negative_cases():
    assert are_math_expressions_equivalent("x^2 + 1", "x^2 - 1") is False
    assert are_math_expressions_equivalent(r"\cos x + x\sin x", r"\cos x - x\sin x") is False
    assert are_math_expressions_equivalent("2x", "3x") is False


def test_grade_single_question_mcq_tf_fill_blank():
    q_mcq = QuestionWithAnswer(
        id="q1",
        topicId="t1",
        type="mcq",
        promptLaTeX="Đạo hàm của $x^2$?",
        optionsLaTeX=["$x$", "$2x$", "$x^2$", "$2$"],
        correctAnswerLaTeX="$2x$",
    )
    assert grade_single_question(q_mcq, "$2x$") is True
    assert grade_single_question(q_mcq, "B") is True
    assert grade_single_question(q_mcq, "1") is True
    assert grade_single_question(q_mcq, "A") is False

    q_tf = QuestionWithAnswer(
        id="q2",
        topicId="t1",
        type="true_false",
        promptLaTeX="Mọi ma trận đối xứng thực đều chéo hóa trực giao được.",
        optionsLaTeX=["Đúng", "Sai"],
        correctAnswerLaTeX="Đúng",
    )
    assert grade_single_question(q_tf, "Đúng") is True
    assert grade_single_question(q_tf, "true") is True
    assert grade_single_question(q_tf, "Sai") is False

    q_fill = QuestionWithAnswer(
        id="q3",
        topicId="t1",
        type="fill_blank",
        promptLaTeX="Tính đạo hàm của $y = x\\cos x$.",
        correctAnswerLaTeX=r"$\cos x - x \sin x$",
    )
    assert grade_single_question(q_fill, "-x*sin(x) + cos(x)") is True
    assert grade_single_question(q_fill, "cos(x) + x*sin(x)") is False


def test_final_checkpoint_readiness_score_and_gap_report():
    questions = [
        QuestionWithAnswer(
            id="q1",
            chapterId="ch1",
            topicId="t1",
            type="mcq",
            promptLaTeX="Q1",
            optionsLaTeX=["A", "B"],
            correctAnswerLaTeX="A",
            sourceCitation=QuestionCitation(fileName="gt1.pdf", pageNumber=2),
        ),
        QuestionWithAnswer(
            id="q2",
            chapterId="ch2",
            topicId="t2",
            type="fill_blank",
            promptLaTeX="Q2",
            correctAnswerLaTeX="x^2 + 1",
            sourceCitation=QuestionCitation(fileName="gt1.pdf", pageNumber=10),
        ),
    ]
    req = GradeAssessmentRequest(
        assessmentType="final_checkpoint",
        questions=questions,
        userAnswers=[
            UserAnswer(questionId="q1", answer="A"),
            UserAnswer(questionId="q2", answer="x^2 - 1"),
        ],
        topicMetadata=[
            TopicMetadataItem(topicId="t1", chapterId="ch1", isExamFocus=False),
            TopicMetadataItem(topicId="t2", chapterId="ch2", isExamFocus=True),
        ],
    )
    res = grade_assessment(req)
    assert res.scorePercent == 50
    # Weighted: t1 (1.0) right, t2 (1.25 exam focus) wrong -> 1.0 / 2.25 = 44%
    assert res.readinessScore == 44
    assert res.weakTopicIds == ["t2"]
    assert res.gapReportByChapter is not None
    assert len(res.gapReportByChapter) == 2
    by_ch = {g.chapterId: g for g in res.gapReportByChapter}
    assert by_ch["ch1"].masteryPercent == 100
    assert by_ch["ch2"].masteryPercent == 0
    assert by_ch["ch2"].weakTopics == ["t2"]
