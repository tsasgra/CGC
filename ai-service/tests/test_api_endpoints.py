"""End-to-end integration tests covering all 16 FastAPI endpoints in `ai-service`."""

from __future__ import annotations

import json
from pathlib import Path

from docx import Document
from PIL import Image

REPO_ROOT = Path(__file__).resolve().parent.parent.parent


def test_health_endpoint_no_auth_required(client):
    resp = client.get("/ai/rag/health")
    assert resp.status_code == 200
    body = resp.json()
    assert body["status"] in ("ok", "degraded")
    assert isinstance(body["geminiReady"], bool)
    assert body["vectorDbReady"] is True
    assert body["workerQueueDepth"] == 0


def test_internal_auth_guard_rejects_missing_or_wrong_key(client):
    resp_missing = client.post(
        "/ai/documents/classify-role",
        json={"fileUrl": "", "mimeType": "application/pdf", "fileName": "de-cuong.pdf"},
    )
    assert resp_missing.status_code == 401

    resp_wrong = client.post(
        "/ai/documents/classify-role",
        headers={"x-internal-api-key": "wrong-key"},
        json={"fileUrl": "", "mimeType": "application/pdf", "fileName": "de-cuong.pdf"},
    )
    assert resp_wrong.status_code == 401


def test_seed_ingest_base_course_with_real_pdf(client, internal_headers, tmp_path):
    sample_pdf = (
        REPO_ROOT
        / "tailieu"
        / "giaitich"
        / "chuong2"
        / "Lý thuyết + Bài tập minh họa - 2.1 Tích phân bất định.pdf"
    )
    expected_pages = 6
    if not sample_pdf.exists():
        import pymupdf

        sample_pdf = tmp_path / "sample-gt1.pdf"
        doc = pymupdf.open()
        page = doc.new_page()
        page.insert_text((72, 72), "Chuong 2: Tich phan bat dinh\nCong thuc: integral x^n dx = x^(n+1)/(n+1) + C")
        doc.save(str(sample_pdf))
        doc.close()
        expected_pages = 1

    resp = client.post(
        "/ai/seed/ingest-base-course",
        headers=internal_headers,
        json={
            "baseCourseId": "11111111-1111-4111-8111-111111111101",
            "subjectTitle": "Giải tích 1",
            "storagePath": "shared-pdfs/gt1-2.1.pdf",
            "localPath": str(sample_pdf),
        },
    )
    assert resp.status_code == 200
    body = resp.json()
    assert body["baseCourseId"] == "11111111-1111-4111-8111-111111111101"
    assert body["totalPages"] == expected_pages
    assert body["chunksEmbedded"] >= expected_pages
    assert len(body["baseSyllabusTree"]["chapters"]) >= 1


def test_documents_classify_role_and_ingest_all_4_formats(client, internal_headers, tmp_path):
    # 1. Classify role (JSON, Exam Outline, Supplementary)
    r_json = client.post(
        "/ai/documents/classify-role",
        headers=internal_headers,
        json={"fileUrl": "", "mimeType": "application/json", "fileName": "syllabus.json"},
    )
    assert r_json.status_code == 200
    assert r_json.json()["detectedRole"] == "syllabus_json"

    r_exam = client.post(
        "/ai/documents/classify-role",
        headers=internal_headers,
        json={"fileUrl": "", "mimeType": "application/pdf", "fileName": "de-cuong-on-thi-gt1.pdf"},
    )
    assert r_exam.status_code == 200
    assert r_exam.json()["detectedRole"] == "exam_outline"

    # 2. Ingest JSON syllabus file
    json_file = tmp_path / "custom.json"
    json_file.write_text(
        json.dumps(
            {
                "chapters": [
                    {
                        "id": "c1",
                        "code": "1",
                        "title": "Chương 1. Chuỗi số",
                        "order": 1,
                        "topics": [
                            {"id": "c1-t1", "code": "1.1", "title": "Chuỗi số dương và tiêu chuẩn D'Alembert"}
                        ],
                    }
                ]
            },
            ensure_ascii=False,
        ),
        encoding="utf-8",
    )
    r_ing_json = client.post(
        "/ai/documents/ingest",
        headers=internal_headers,
        json={
            "jobId": "job-json-1",
            "userId": "u1",
            "courseId": "c1",
            "documentId": "doc-json-1",
            "fileUrl": str(json_file),
            "mimeType": "application/json",
            "fileName": "custom.json",
            "fileRole": "auto",
            "callbackUrl": "",
        },
    )
    assert r_ing_json.status_code == 200
    assert r_ing_json.json() == {"accepted": True, "jobId": "job-json-1"}

    # 3. Ingest DOCX file
    docx_file = tmp_path / "lecture.docx"
    doc = Document()
    doc.add_heading("Đạo hàm và vi phân", level=1)
    doc.add_paragraph("Quy tắc tích (uv)' = u'v + uv' là kiến thức trọng tâm.")
    doc.save(str(docx_file))
    r_ing_docx = client.post(
        "/ai/documents/ingest",
        headers=internal_headers,
        json={
            "jobId": "job-docx-1",
            "userId": "u1",
            "courseId": "c1",
            "documentId": "doc-docx-1",
            "fileUrl": str(docx_file),
            "mimeType": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            "fileName": "lecture.docx",
            "fileRole": "supplementary",
            "callbackUrl": "",
        },
    )
    assert r_ing_docx.status_code == 200

    # 4. Ingest PNG Image
    img_file = tmp_path / "slide.png"
    Image.new("RGB", (64, 64), color=(255, 255, 255)).save(str(img_file))
    r_ing_img = client.post(
        "/ai/documents/ingest",
        headers=internal_headers,
        json={
            "jobId": "job-img-1",
            "userId": "u1",
            "courseId": "c1",
            "documentId": "doc-img-1",
            "fileUrl": str(img_file),
            "mimeType": "image/png",
            "fileName": "slide.png",
            "fileRole": "supplementary",
            "callbackUrl": "",
        },
    )
    assert r_ing_img.status_code == 200

    # Verify chunks were indexed into private vector store
    r_search = client.post(
        "/ai/rag/search",
        headers=internal_headers,
        json={"userId": "u1", "courseId": "c1", "query": "Quy tắc tích đạo hàm", "scopes": ["private"]},
    )
    assert r_search.status_code == 200
    assert len(r_search.json()["chunks"]) >= 1


def test_syllabus_merge_and_build_from_scratch(client, internal_headers):
    base_tree = {
        "chapters": [
            {
                "id": "ch1",
                "code": "1",
                "title": "Chương 1. Giới hạn và Đạo hàm",
                "order": 1,
                "topics": [
                    {"id": "t1", "code": "1.1", "title": "Giới hạn hàm số", "estimatedMinutes": 35, "prerequisites": []},
                    {"id": "t2", "code": "1.2", "title": "Quy tắc đạo hàm", "estimatedMinutes": 40, "prerequisites": ["t1"]},
                ],
            }
        ]
    }
    r_merge = client.post(
        "/ai/syllabus/merge",
        headers=internal_headers,
        json={
            "jobId": "job-merge-1",
            "userId": "u1",
            "courseId": "c1",
            "baseSyllabusTree": base_tree,
            "privateDocuments": [
                {"id": "d1", "fileName": "de-cuong-thi.pdf", "fileRole": "exam_outline"},
                {"id": "d2", "fileName": "slide-bo-sung.pdf", "fileRole": "supplementary"},
            ],
        },
    )
    assert r_merge.status_code == 200
    body = r_merge.json()
    assert body["aiGenerated"] is True
    assert "mergedSyllabusTree" in body
    assert len(body["diffSummary"]["examFocusTopicIds"]) >= 1

    r_scratch = client.post(
        "/ai/syllabus/build-from-scratch",
        headers=internal_headers,
        json={
            "jobId": "job-scratch-1",
            "userId": "u1",
            "courseId": "c2",
            "courseTitle": "Xác suất thống kê",
            "privateDocuments": [{"id": "d3", "fileName": "xstk.pdf", "fileRole": "supplementary"}],
        },
    )
    assert r_scratch.status_code == 200
    assert len(r_scratch.json()["syllabusTree"]["chapters"]) >= 1


def test_content_summary_and_topic_qa_off_topic_guardrail(client, internal_headers):
    r_sum = client.post(
        "/ai/content/topic-summary",
        headers=internal_headers,
        json={
            "userId": "u1",
            "courseId": "c1",
            "topicId": "gt1-2.2",
            "topicTitle": "Tích phân xác định và công thức Newton–Leibniz",
            "learnerType": "student_year_1",
            "goalLevel": "good",
        },
    )
    assert r_sum.status_code == 200
    body = r_sum.json()
    assert body["aiGenerated"] is True
    assert len(body["keyFormulasLaTeX"]) >= 1
    assert len(body["workedExamples"]) >= 1
    assert len(body["citations"]) >= 1

    # On-topic QA
    r_qa_on = client.post(
        "/ai/content/topic-qa",
        headers=internal_headers,
        json={
            "userId": "u1",
            "courseId": "c1",
            "topicId": "gt1-2.2",
            "topicTitle": "Tích phân xác định",
            "question": "Khi đổi biến trong tích phân xác định có cần đổi cận không?",
        },
    )
    assert r_qa_on.status_code == 200
    assert r_qa_on.json()["isOffTopic"] is False

    # Off-topic QA
    r_qa_off = client.post(
        "/ai/content/topic-qa",
        headers=internal_headers,
        json={
            "userId": "u1",
            "courseId": "c1",
            "topicId": "gt1-2.2",
            "topicTitle": "Tích phân xác định",
            "question": "Dự báo thời tiết Hà Nội ngày mai thế nào?",
        },
    )
    assert r_qa_off.status_code == 200
    assert r_qa_off.json()["isOffTopic"] is True


def test_micro_quiz_checkpoint_diagnostic_and_grading_endpoints(client, internal_headers):
    # 1. Micro-quiz generate (default 3 questions, mandatory hintLaTeX, exclude hashes)
    r_mq1 = client.post(
        "/ai/assessments/micro-quiz/generate",
        headers=internal_headers,
        json={
            "userId": "u1",
            "courseId": "c1",
            "topicId": "gt1-2.2",
            "topicTitle": "Tích phân xác định",
            "goalLevel": "good",
            "questionCount": 3,
        },
    )
    assert r_mq1.status_code == 200
    qs1 = r_mq1.json()["questions"]
    assert len(qs1) == 3
    assert all(q["hintLaTeX"] for q in qs1)

    hashes1 = [q["questionHash"] for q in qs1]
    r_mq2 = client.post(
        "/ai/assessments/micro-quiz/generate",
        headers=internal_headers,
        json={
            "userId": "u1",
            "courseId": "c1",
            "topicId": "gt1-2.2",
            "topicTitle": "Tích phân xác định",
            "goalLevel": "excellent",
            "questionCount": 3,
            "excludeQuestionHashes": hashes1,
        },
    )
    assert r_mq2.status_code == 200
    hashes2 = [q["questionHash"] for q in r_mq2.json()["questions"]]
    assert set(hashes1).isdisjoint(set(hashes2))

    # Validation check: questionCount outside [3, 5] -> 422
    r_bad_mq = client.post(
        "/ai/assessments/micro-quiz/generate",
        headers=internal_headers,
        json={
            "userId": "u1",
            "courseId": "c1",
            "topicId": "gt1-2.2",
            "topicTitle": "Tích phân xác định",
            "questionCount": 10,
        },
    )
    assert r_bad_mq.status_code == 422

    # 2. Final Checkpoint generate (must disable hintLaTeX)
    r_cp = client.post(
        "/ai/assessments/checkpoint/generate",
        headers=internal_headers,
        json={
            "userId": "u1",
            "courseId": "c1",
            "checkpointType": "final",
            "chapterWeights": [
                {
                    "chapterId": "ch1",
                    "weight": 0.5,
                    "topics": [{"topicId": "t1", "title": "Giới hạn", "isExamFocus": True}],
                },
                {
                    "chapterId": "ch2",
                    "weight": 0.5,
                    "topics": [{"topicId": "t2", "title": "Tích phân", "isExamFocus": True}],
                },
            ],
            "goalLevel": "good",
            "questionCount": 10,
            "includeSkippedTopics": True,
        },
    )
    assert r_cp.status_code == 200
    cp_qs = r_cp.json()["questions"]
    assert len(cp_qs) == 10
    assert all(q["hintLaTeX"] is None for q in cp_qs)
    assert all(q["topicId"] in ("t1", "t2") for q in cp_qs)

    # 3. Grade endpoint
    r_grade = client.post(
        "/ai/assessments/grade",
        headers=internal_headers,
        json={
            "assessmentType": "final_checkpoint",
            "questions": cp_qs,
            "userAnswers": [
                {"questionId": q["id"], "answer": q["correctAnswerLaTeX"]}
                for q in cp_qs[:8]
            ],
            "topicMetadata": [
                {"topicId": "t1", "chapterId": "ch1", "isExamFocus": True},
                {"topicId": "t2", "chapterId": "ch2", "isExamFocus": True},
            ],
        },
    )
    assert r_grade.status_code == 200
    g_body = r_grade.json()
    assert g_body["scorePercent"] == 80
    assert g_body["readinessScore"] == 80
    assert len(g_body["gapReportByChapter"]) >= 1

    # 4. Diagnostic parse-prior-knowledge, generate, evaluate
    r_prior = client.post(
        "/ai/diagnostic/parse-prior-knowledge",
        headers=internal_headers,
        json={
            "priorKnowledgeNote": "Em đã học xong phần giới hạn hàm số và tích phân xác định rồi ạ.",
            "syllabusTree": {
                "chapters": [
                    {
                        "id": "ch1",
                        "title": "Chương 1",
                        "topics": [
                            {"id": "gt1-1.1", "code": "1.1", "title": "Giới hạn hàm số"},
                            {"id": "gt1-2.2", "code": "2.2", "title": "Tích phân xác định"},
                            {"id": "gt1-3.4", "code": "3.4", "title": "Cực trị có điều kiện"},
                        ],
                    }
                ]
            },
        },
    )
    assert r_prior.status_code == 200
    assert "gt1-1.1" in r_prior.json()["suggestedTopicIds"]
    assert "gt1-2.2" in r_prior.json()["suggestedTopicIds"]

    r_dgen = client.post(
        "/ai/diagnostic/generate",
        headers=internal_headers,
        json={
            "userId": "u1",
            "courseId": "c1",
            "knownTopics": [{"topicId": "gt1-1.1", "title": "Giới hạn hàm số"}],
            "learnerType": "student_year_1",
            "goalLevel": "good",
            "questionsPerTopic": 1,
        },
    )
    assert r_dgen.status_code == 200
    d_qs = r_dgen.json()["questions"]
    assert len(d_qs) == 1

    r_deval = client.post(
        "/ai/diagnostic/evaluate",
        headers=internal_headers,
        json={
            "userId": "u1",
            "courseId": "c1",
            "questions": d_qs,
            "userAnswers": [{"questionId": d_qs[0]["id"], "answer": d_qs[0]["correctAnswerLaTeX"]}],
        },
    )
    assert r_deval.status_code == 200
    assert r_deval.json()["overallScore"] == 100.0
    assert r_deval.json()["topicEvaluations"][0]["classification"] == "strong"
