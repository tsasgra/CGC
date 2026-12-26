"""Schemas for /ai/assessments endpoints (Micro-quiz, Checkpoint, Grading)."""

from typing import List, Literal, Optional
from pydantic import BaseModel, Field

from app.schemas.common import QuestionCitation, QuestionWithAnswer, UserAnswer


class MicroQuizGenerateRequest(BaseModel):
    userId: str = Field(..., min_length=1)
    courseId: str = Field(..., min_length=1)
    baseCourseId: Optional[str] = None
    topicId: str = Field(..., min_length=1)
    topicTitle: str = Field(..., min_length=1)
    goalLevel: Literal["pass", "good", "excellent"] = "good"
    questionCount: int = Field(default=10, ge=3, le=15)
    excludeQuestionHashes: List[str] = Field(default_factory=list)


class MicroQuizGenerateResponse(BaseModel):
    questions: List[QuestionWithAnswer]
    aiGenerated: bool = True


class CheckpointTopicItem(BaseModel):
    topicId: str
    title: str
    isSkipped: bool = False
    isExamFocus: bool = False


class ChapterWeightItem(BaseModel):
    chapterId: str
    weight: float = Field(..., gt=0)
    topics: List[CheckpointTopicItem] = Field(default_factory=list)


class CheckpointGenerateRequest(BaseModel):
    userId: str = Field(..., min_length=1)
    courseId: str = Field(..., min_length=1)
    baseCourseId: Optional[str] = None
    checkpointType: Literal["chapter", "final"]
    chapterWeights: List[ChapterWeightItem] = Field(..., min_length=1)
    goalLevel: str = "good"
    questionCount: int = Field(default=10, ge=3, le=40)
    includeSkippedTopics: bool = False


class CheckpointGenerateResponse(BaseModel):
    questions: List[QuestionWithAnswer]
    aiGenerated: bool = True


class TopicMetadataItem(BaseModel):
    topicId: str
    chapterId: Optional[str] = None
    isSkipped: bool = False
    isExamFocus: bool = False


class GradeAssessmentRequest(BaseModel):
    assessmentType: Literal["micro_quiz", "chapter_checkpoint", "final_checkpoint"]
    questions: List[QuestionWithAnswer] = Field(..., min_length=1)
    userAnswers: List[UserAnswer] = Field(default_factory=list)
    topicMetadata: List[TopicMetadataItem] = Field(default_factory=list)


class GradedItem(BaseModel):
    questionId: str
    topicId: Optional[str] = None
    isCorrect: bool
    correctAnswerLaTeX: str = ""
    explanationLaTeX: str = ""
    sourceCitation: Optional[QuestionCitation] = None


class ChapterGapReport(BaseModel):
    chapterId: str
    masteryPercent: int
    weakTopics: List[str] = Field(default_factory=list)
    recommendationLaTeX: str


class GradeAssessmentResponse(BaseModel):
    scorePercent: int
    readinessScore: Optional[int] = None
    gradedItems: List[GradedItem]
    weakTopicIds: List[str] = Field(default_factory=list)
    gapReportByChapter: Optional[List[ChapterGapReport]] = None
    aiGenerated: bool = True
