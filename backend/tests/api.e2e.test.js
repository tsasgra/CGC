process.env.NODE_ENV = 'test';
process.env.DB_DRIVER = 'memory';
process.env.AI_MOCK_FALLBACK = 'true';

import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { PDFDocument } from 'pdf-lib';
import { createApp } from '../src/app.js';
import { db, resetMemoryDb } from '../src/libs/db.js';
import { env } from '../src/config/env.js';
import { addDays, todayStr } from '../src/utils/dateUtils.js';

const app = createApp();

describe('MiuLearn Backend REST API — Full 58-Endpoint E2E Suite', () => {
  beforeEach(() => {
    resetMemoryDb();
  });

  it('Health & Swagger docs are accessible', async () => {
    const health = await request(app).get('/health');
    assert.equal(health.status, 200);
    assert.equal(health.body.status, 'ok');

    const apiHealth = await request(app).get('/api/health');
    assert.equal(apiHealth.status, 200);

    const swagger = await request(app).get('/api-docs.json');
    assert.equal(swagger.status, 200);
    let endpointCount = 0;
    for (const methods of Object.values(swagger.body.paths)) {
      endpointCount += Object.keys(methods).length;
    }
    assert.equal(endpointCount, 58, 'Swagger spec must document all 58 Backend endpoints');
  });

  it('Workflow 1 & 2 & 8: Auth (register, duplicate 409, login, refresh rotation, forgot/reset password, logout, google) + Onboarding + Users Profile/Avatar/Notifications', async () => {
    // 1. Register
    const reg = await request(app).post('/api/auth/register').send({
      firstName: 'Minh',
      lastName: 'Anh',
      username: 'minhanh',
      email: 'minhanh@hust.edu.vn',
      password: 'Password123'
    });
    assert.equal(reg.status, 201);
    assert.ok(reg.body.accessToken);
    assert.equal(reg.body.user.displayName, 'Minh Anh');
    assert.equal(reg.body.user.onboardingCompleted, false);
    const regCookies = reg.headers['set-cookie'];
    assert.ok(regCookies && regCookies.some((c) => c.startsWith('refreshToken=')));

    // Duplicate 409
    const dup = await request(app).post('/api/auth/register').send({
      firstName: 'Minh',
      lastName: 'Anh',
      username: 'minhanh',
      email: 'other@hust.edu.vn',
      password: 'Password123'
    });
    assert.equal(dup.status, 409);

    // 2. Refresh token rotation
    const refreshed = await request(app).post('/api/auth/refresh').set('Cookie', regCookies);
    assert.equal(refreshed.status, 200);
    assert.ok(refreshed.body.accessToken);
    const rotatedCookies = refreshed.headers['set-cookie'];

    // Reusing old refresh token must fail 403
    const reused = await request(app).post('/api/auth/refresh').set('Cookie', regCookies);
    assert.equal(reused.status, 403);

    const token = refreshed.body.accessToken;

    // 3. Onboarding GET -> POST -> duplicate 409 -> PATCH
    const obGet = await request(app).get('/api/onboarding').set('Authorization', `Bearer ${token}`);
    assert.equal(obGet.status, 200);
    assert.equal(obGet.body.onboardingCompleted, false);

    const obPost = await request(app)
      .post('/api/onboarding')
      .set('Authorization', `Bearer ${token}`)
      .send({
        learnerType: 'student_year_1',
        goalLevel: 'good',
        studyStyle: 'daily_even',
        preferredTimeSlot: 'evening',
        priorKnowledgeNote: 'Đã học giới hạn và đạo hàm cơ bản',
        defaultDailyMinutes: 45,
        weeklyTemplate: { mon: 45, tue: 45, wed: 45, thu: 45, fri: 45, sat: 60, sun: 0 }
      });
    assert.equal(obPost.status, 201);
    assert.equal(obPost.body.onboardingCompleted, true);
    assert.equal(obPost.body.weeklyTemplate.sun, 0);

    const obDup = await request(app)
      .post('/api/onboarding')
      .set('Authorization', `Bearer ${token}`)
      .send({
        learnerType: 'student_year_1',
        goalLevel: 'good',
        studyStyle: 'daily_even',
        preferredTimeSlot: 'evening',
        weeklyTemplate: { mon: 45, tue: 45, wed: 45, thu: 45, fri: 45, sat: 60, sun: 0 }
      });
    assert.equal(obDup.status, 409);

    const obPatch = await request(app)
      .patch('/api/onboarding')
      .set('Authorization', `Bearer ${token}`)
      .send({ goalLevel: 'excellent' });
    assert.equal(obPatch.status, 200);
    assert.equal(obPatch.body.profile.goalLevel, 'excellent');

    // 4. Users Profile, Avatar, Notifications
    const me = await request(app).get('/api/users/me').set('Authorization', `Bearer ${token}`);
    assert.equal(me.status, 200);
    assert.equal(me.body.passwordHash, undefined);
    assert.equal(me.body.onboardingCompleted, true);

    const upd = await request(app)
      .patch('/api/users/me')
      .set('Authorization', `Bearer ${token}`)
      .send({ school: 'Đại học Bách Khoa Hà Nội', major: 'KHMT' });
    assert.equal(upd.status, 200);
    assert.equal(upd.body.user.school, 'Đại học Bách Khoa Hà Nội');

    const avatar = await request(app)
      .post('/api/users/me/avatar')
      .set('Authorization', `Bearer ${token}`)
      .attach('file', Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), {
        filename: 'avatar.png',
        contentType: 'image/png'
      });
    assert.equal(avatar.status, 200);
    assert.ok(avatar.body.avatarUrl.includes('/storage/avatars/'));

    const notif = await request(app)
      .patch('/api/users/me/notifications')
      .set('Authorization', `Bearer ${token}`)
      .send({ dailyStudyReminder: true, overdueEndOfDayAlert: true, timezone: 'Asia/Ho_Chi_Minh' });
    assert.equal(notif.status, 200);
    assert.equal(notif.body.notificationSettings.dailyStudyReminder, true);

    // Invalid timezone -> 400
    const badTz = await request(app)
      .patch('/api/users/me/notifications')
      .set('Authorization', `Bearer ${token}`)
      .send({ timezone: 'Invalid/Zone' });
    assert.equal(badTz.status, 400);

    // 5. Logout & Forgot/Reset password
    const out = await request(app).post('/api/auth/logout').set('Cookie', rotatedCookies);
    assert.equal(out.status, 200);

    const forgot = await request(app).post('/api/auth/forgot-password').send({ email: 'minhanh@hust.edu.vn' });
    assert.equal(forgot.status, 200);
    assert.ok(forgot.body._testResetToken);

    const reset = await request(app).post('/api/auth/reset-password').send({
      token: forgot.body._testResetToken,
      newPassword: 'NewPassword456'
    });
    assert.equal(reset.status, 200);

    // Reusing reset token -> 410
    const resetAgain = await request(app).post('/api/auth/reset-password').send({
      token: forgot.body._testResetToken,
      newPassword: 'NewPassword789'
    });
    assert.equal(resetAgain.status, 410);

    // Login with new password succeeds
    const loginNew = await request(app).post('/api/auth/login').send({
      identifier: 'minhanh@hust.edu.vn',
      password: 'NewPassword456'
    });
    assert.equal(loginNew.status, 200);
    assert.ok(loginNew.body.accessToken);

    // Optional Google Auth endpoint without config -> 401
    const googleRes = await request(app).post('/api/auth/google').send({ idToken: 'fake-google-id-token-123' });
    assert.equal(googleRes.status, 401);
  });

  it('Screen 00 -> 05 Core MVP Demo Flow: Library, Guest Demo, Roadmap, Learn Topic (KaTeX + WorkedExamples), Micro-quiz (Draft + Fail -> Auto-reschedule + Pass >= 80% -> Completed)', async () => {
    // 1. Public Library Catalog
    const lib = await request(app).get('/api/library/courses');
    assert.equal(lib.status, 200);
    assert.equal(lib.body.courses.length, 3);
    const gt1 = lib.body.courses.find((c) => c.code === 'GT1');
    assert.equal(gt1.symbol, '∫');
    assert.equal(gt1.chapterCount, 3);
    assert.equal(gt1.topicCount, 12);

    const libDetail = await request(app).get(`/api/library/courses/${gt1.id}`);
    assert.equal(libDetail.status, 200);
    assert.equal(libDetail.body.baseSyllabusTree.chapters.length, 3);

    // 2. Screen 00 CTA: "Bắt đầu học thử" (unauthenticated guest)
    const demo = await request(app).post('/api/courses/demo').send({});
    assert.equal(demo.status, 201);
    assert.ok(demo.body.demoSessionToken);
    assert.equal(demo.body.roadmap.progress.completed, 5);
    assert.equal(demo.body.roadmap.progress.total, 12);

    const token = demo.body.demoSessionToken;
    const courseId = demo.body.course.id;

    // Find current next topic (Topic 2.2: Các quy tắc tính đạo hàm)
    const ch2 = demo.body.roadmap.chapters.find((c) => c.code === '2');
    const topic22 = ch2.topics.find((t) => t.code === '2.2');
    assert.ok(topic22);
    assert.equal(topic22.isCurrentNext, true);

    // 3. Screen 04: Open Topic 2.2 (pending -> in_progress)
    const learn = await request(app)
      .get(`/api/roadmap/${courseId}/topics/${topic22.id}`)
      .set('Authorization', `Bearer ${token}`);
    assert.equal(learn.status, 200);
    assert.equal(learn.body.topic.status, 'in_progress');
    assert.equal(learn.body.aiGenerated, true);
    assert.ok(learn.body.keyFormulasLaTeX.length >= 2);
    assert.ok(learn.body.workedExamples.length >= 1);
    assert.equal(learn.body.citations[0].sourceLabel, 'Giải tích 1 · Tài liệu mẫu, trang 6');
    assert.equal(learn.body.chapterSidebar.topics.length, 4);

    // Optional AI Q&A
    const qa = await request(app)
      .post(`/api/roadmap/${courseId}/topics/${topic22.id}/ask`)
      .set('Authorization', `Bearer ${token}`)
      .send({ question: 'Tại sao đạo hàm của cos x lại có dấu trừ?' });
    assert.equal(qa.status, 200);
    assert.equal(qa.body.isOffTopic, false);

    // 4. Screen 05: Start Micro-quiz (3 questions with hintLaTeX, no correctAnswerLaTeX)
    const startQ = await request(app)
      .post(`/api/quizzes/topics/${topic22.id}/start`)
      .set('Authorization', `Bearer ${token}`)
      .send({});
    assert.equal(startQ.status, 200);
    assert.equal(startQ.body.questions.length, 3);
    assert.equal(startQ.body.passThreshold, 80);
    assert.ok(startQ.body.questions[0].hintLaTeX);
    assert.equal(startQ.body.questions[0].correctAnswerLaTeX, undefined);

    const attemptId = startQ.body.attemptId;

    // Auto-save draft answers
    const draft = await request(app)
      .patch(`/api/quizzes/attempts/${attemptId}/answers`)
      .set('Authorization', `Bearer ${token}`)
      .send({
        answers: [{ questionId: startQ.body.questions[0].id, answer: 'A' }]
      });
    assert.equal(draft.status, 200);
    assert.equal(draft.body.answeredCount, 1);

    // Resuming quiz returns savedAnswers
    const resumeQ = await request(app)
      .post(`/api/quizzes/topics/${topic22.id}/start`)
      .set('Authorization', `Bearer ${token}`)
      .send({});
    assert.equal(resumeQ.status, 200);
    assert.equal(resumeQ.body.attemptId, attemptId);
    assert.equal(resumeQ.body.savedAnswers.length, 1);

    // Submit failing answers (< 80%) -> topic becomes needs_review + autoRescheduledReview
    const failSubmit = await request(app)
      .post(`/api/quizzes/attempts/${attemptId}/submit`)
      .set('Authorization', `Bearer ${token}`)
      .send({
        answers: startQ.body.questions.map((q) => ({ questionId: q.id, answer: 'WRONG_ANSWER' }))
      });
    assert.equal(failSubmit.status, 200);
    assert.equal(failSubmit.body.passed, false);
    assert.equal(failSubmit.body.topicStatus, 'needs_review');
    assert.ok(failSubmit.body.autoRescheduledReview?.scheduledDate);

    // Review attempt endpoint
    const review = await request(app)
      .get(`/api/quizzes/attempts/${attemptId}`)
      .set('Authorization', `Bearer ${token}`);
    assert.equal(review.status, 200);
    assert.equal(review.body.results.length, 3);

    // Retake quiz and pass (>= 80%) -> topic becomes completed
    const retakeStart = await request(app)
      .post(`/api/quizzes/topics/${topic22.id}/start`)
      .set('Authorization', `Bearer ${token}`)
      .send({ retake: true });
    assert.equal(retakeStart.status, 200);
    assert.notEqual(retakeStart.body.attemptId, attemptId);

    const storedAttempt = await db.findOne('assessment_attempts', { id: retakeStart.body.attemptId });
    const correctAnswers = storedAttempt.questions_snapshot.map((q) => ({
      questionId: q.id,
      answer: q.correctAnswerLaTeX
    }));

    const passSubmit = await request(app)
      .post(`/api/quizzes/attempts/${retakeStart.body.attemptId}/submit`)
      .set('Authorization', `Bearer ${token}`)
      .send({ answers: correctAnswers });
    assert.equal(passSubmit.status, 200);
    assert.equal(passSubmit.body.passed, true);
    assert.equal(passSubmit.body.scorePercent, 100);
    assert.equal(passSubmit.body.topicStatus, 'completed');
    assert.equal(passSubmit.body.nextAction.type, 'next_topic');
  });

  it('Workflow 3, 4, 5, 6, 7 & Internal: Course Creation, Docs Upload (PDF+JSON), AI Merger/Callback, Diagnostic, Schedule Overrides, Overdue Handling (3 options + 409 checks), Checkpoints & Revision Roadmap, Cron', async () => {
    const reg = await request(app).post('/api/auth/register').send({
      firstName: 'Tuong',
      lastName: 'Nguyen',
      username: 'tuongbe',
      email: 'tuong@hust.edu.vn',
      password: 'Password123'
    });
    const token = reg.body.accessToken;

    await request(app)
      .post('/api/onboarding')
      .set('Authorization', `Bearer ${token}`)
      .send({
        learnerType: 'student_year_2',
        goalLevel: 'excellent',
        studyStyle: 'daily_even',
        preferredTimeSlot: 'evening',
        weeklyTemplate: { mon: 45, tue: 45, wed: 45, thu: 45, fri: 45, sat: 60, sun: 60 }
      });

    const lib = await request(app).get('/api/library/courses');
    const gt1 = lib.body.courses.find((c) => c.code === 'GT1');
    const examDate = addDays(todayStr(), 25);

    // 1. Create Course (Screen 01)
    const created = await request(app)
      .post('/api/courses')
      .set('Authorization', `Bearer ${token}`)
      .send({
        mode: 'shared_plus_private',
        baseCourseId: gt1.id,
        title: 'Giải tích 1 — K69',
        examDateTime: `${examDate}T08:00`,
        dailyStudyMinutes: 45
      });
    assert.equal(created.status, 201);
    assert.equal(created.body.syllabusReady, true);
    const courseId = created.body.course.id;

    // Courses list & Exam Schedule
    const courseList = await request(app).get('/api/courses').set('Authorization', `Bearer ${token}`);
    assert.equal(courseList.status, 200);
    assert.equal(courseList.body.courses.length, 1);

    const examSched = await request(app).get('/api/courses/exam-schedule').set('Authorization', `Bearer ${token}`);
    assert.equal(examSched.status, 200);
    assert.equal(examSched.body.exams[0].courseId, courseId);

    // 2. Upload real PDF + valid JSON syllabus document
    const pdfDoc = await PDFDocument.create();
    pdfDoc.addPage();
    const pdfBytes = Buffer.from(await pdfDoc.save());

    const jsonSyllabus = Buffer.from(
      JSON.stringify({
        title: 'Bổ sung GT1',
        chapters: [
          {
            code: '1',
            title: 'Chương 1 bổ sung',
            topics: [{ code: '1.1', title: 'Ôn tập giới hạn', estimatedMinutes: 30 }]
          }
        ]
      })
    );

    const up = await request(app)
      .post(`/api/courses/${courseId}/documents`)
      .set('Authorization', `Bearer ${token}`)
      .field('fileRoles', JSON.stringify(['exam_outline', 'syllabus_json']))
      .attach('files', pdfBytes, { filename: 'de-cuong-on-thi.pdf', contentType: 'application/pdf' })
      .attach('files', jsonSyllabus, { filename: 'bo-sung.json', contentType: 'application/json' });
    assert.equal(up.status, 201);
    assert.equal(up.body.documents.length, 2);

    const docIdToDelete = up.body.documents[1].id;
    const jobId = up.body.documents[0].jobId;

    // Poll job status
    const jobStatus = await request(app)
      .get(`/api/courses/${courseId}/jobs/${jobId}`)
      .set('Authorization', `Bearer ${token}`);
    assert.equal(jobStatus.status, 200);
    assert.equal(jobStatus.body.status, 'completed');

    // Run AI Merger (POST /syllabus/build)
    const build = await request(app)
      .post(`/api/courses/${courseId}/syllabus/build`)
      .set('Authorization', `Bearer ${token}`)
      .send({});
    assert.equal(build.status, 202);
    assert.ok(build.body.jobId);

    // Wait a tick for async mock merger
    await new Promise((r) => setTimeout(r, 30));
    const buildJob = await request(app)
      .get(`/api/courses/${courseId}/jobs/${build.body.jobId}`)
      .set('Authorization', `Bearer ${token}`);
    assert.equal(buildJob.status, 200);
    assert.equal(buildJob.body.status, 'completed');

    // Test Internal AI Callback webhook authentication & update
    const badCb = await request(app)
      .post('/api/internal/ai-callback')
      .set('x-internal-api-key', 'wrong-key')
      .send({ jobId: build.body.jobId, jobType: 'syllabus_merge', status: 'completed' });
    assert.equal(badCb.status, 401);

    const goodCb = await request(app)
      .post('/api/internal/ai-callback')
      .set('x-internal-api-key', env.internalApiKey)
      .send({ jobId: build.body.jobId, jobType: 'syllabus_merge', status: 'completed', payload: { ok: true } });
    assert.equal(goodCb.status, 200);
    assert.equal(goodCb.body.received, true);

    // Delete 1 document
    const delDoc = await request(app)
      .delete(`/api/courses/${courseId}/documents/${docIdToDelete}`)
      .set('Authorization', `Bearer ${token}`);
    assert.equal(delDoc.status, 200);

    // Course detail
    const detail = await request(app).get(`/api/courses/${courseId}`).set('Authorization', `Bearer ${token}`);
    assert.equal(detail.status, 200);
    assert.equal(detail.body.documents.length, 1);

    // 3. Diagnostic flow (suggest-known, start, get, submit)
    const suggest = await request(app)
      .post(`/api/diagnostic/${courseId}/suggest-known`)
      .set('Authorization', `Bearer ${token}`)
      .send({ priorKnowledgeNote: 'Mình đã học đạo hàm và hàm số liên tục rồi' });
    assert.equal(suggest.status, 200);
    assert.ok(suggest.body.suggestedTopicIds.length >= 1);

    const diagStart = await request(app)
      .post(`/api/diagnostic/${courseId}/start`)
      .set('Authorization', `Bearer ${token}`)
      .send({ knownTopicIds: ['gt1-1.1'] });
    assert.equal(diagStart.status, 200);
    assert.equal(diagStart.body.skipped, false);

    const diagGet = await request(app).get(`/api/diagnostic/${courseId}`).set('Authorization', `Bearer ${token}`);
    assert.equal(diagGet.status, 200);
    assert.equal(diagGet.body.status, 'in_progress');

    const storedDiag = await db.findOne('assessment_attempts', { id: diagStart.body.diagnosticId });
    const diagSubmit = await request(app)
      .post(`/api/diagnostic/${courseId}/submit`)
      .set('Authorization', `Bearer ${token}`)
      .send({
        diagnosticId: diagStart.body.diagnosticId,
        answers: storedDiag.questions_snapshot.map((q) => ({ questionId: q.id, answer: q.correctAnswerLaTeX }))
      });
    assert.equal(diagSubmit.status, 200);
    assert.equal(diagSubmit.body.topicEvaluations[0].classification, 'strong');

    // 4. Generate Roadmap (Screen 02 -> Screen 03)
    const gen = await request(app)
      .post(`/api/roadmap/${courseId}/generate`)
      .set('Authorization', `Bearer ${token}`)
      .send({
        assessmentMode: 'self_assess',
        knownChapterIds: ['gt1-ch1'],
        dailyStudyMinutes: 45,
        strategy: 'normal'
      });
    assert.equal(gen.status, 200);
    assert.equal(gen.body.roadmap.progress.completed, 4);

    // Personalize course (PATCH /courses/:courseId)
    const patchC = await request(app)
      .patch(`/api/courses/${courseId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ dailyStudyMinutes: 60 });
    assert.equal(patchC.status, 200);
    assert.equal(patchC.body.course.dailyStudyMinutes, 60);

    // 5. Schedule GET, PUT /weekly, PUT/DELETE /overrides/:date
    const schedGet = await request(app).get('/api/schedule').set('Authorization', `Bearer ${token}`);
    assert.equal(schedGet.status, 200);

    const schedWeekly = await request(app)
      .put('/api/schedule/weekly')
      .set('Authorization', `Bearer ${token}`)
      .send({ defaultDailyMinutes: 60, sun: 0 });
    assert.equal(schedWeekly.status, 200);
    assert.equal(schedWeekly.body.recalculatedCourses.length, 1);

    const tomorrow = addDays(todayStr(), 1);
    const ovPut = await request(app)
      .put(`/api/schedule/overrides/${tomorrow}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ availableMinutes: 0, note: 'Nghỉ bận lịch thi môn khác' });
    assert.equal(ovPut.status, 200);
    assert.equal(ovPut.body.override.availableMinutes, 0);

    // Dashboard on rest day (tomorrow) shows isRestDay = true & empty todayTasks
    const dashRest = await request(app)
      .get(`/api/dashboard?date=${tomorrow}`)
      .set('Authorization', `Bearer ${token}`);
    assert.equal(dashRest.status, 200);
    assert.equal(dashRest.body.isRestDay, true);
    assert.deepEqual(dashRest.body.todayTasks, []);

    const ovDel = await request(app)
      .delete(`/api/schedule/overrides/${tomorrow}`)
      .set('Authorization', `Bearer ${token}`);
    assert.equal(ovDel.status, 200);

    // 6. Overdue Handling (simulate 2 overdue topics -> list, reschedule-day 409 overload -> forceOverload, reschedule-week, skip 409 prerequisite -> confirm -> restore)
    const ch2Topics = gen.body.roadmap.chapters.find((c) => c.code === '2').topics;
    const t21 = ch2Topics[0];
    const t22 = ch2Topics[1];
    await db.updateOne('roadmap_topics', { id: t21.id }, { scheduled_date: addDays(todayStr(), -2), overdue: false });
    await db.updateOne('roadmap_topics', { id: t22.id }, { scheduled_date: addDays(todayStr(), -1), overdue: false });

    const odList = await request(app).get('/api/overdue').set('Authorization', `Bearer ${token}`);
    assert.equal(odList.status, 200);
    assert.equal(odList.body.totalCount, 2);
    assert.equal(odList.body.items[0].isPrerequisite, true);

    // Merge into tomorrow (capacity 60, t21=30 + t22=45 = 75 > 60 -> 409 overload confirm)
    const odOverload = await request(app)
      .post(`/api/overdue/${courseId}/reschedule-day`)
      .set('Authorization', `Bearer ${token}`)
      .send({ topicIds: [t21.id, t22.id], quickAction: 'shift_tomorrow', mode: 'merge' });
    assert.equal(odOverload.status, 409);
    assert.equal(odOverload.body.requiresOverloadConfirm, true);

    const odForce = await request(app)
      .post(`/api/overdue/${courseId}/reschedule-day`)
      .set('Authorization', `Bearer ${token}`)
      .send({ topicIds: [t21.id, t22.id], quickAction: 'shift_tomorrow', mode: 'merge', forceOverload: true });
    assert.equal(odForce.status, 200);
    assert.equal(odForce.body.updatedTopics[0].overdue, false);

    // Reschedule week
    const nextWeekStart = addDays(todayStr(), 7);
    const odWeek = await request(app)
      .post(`/api/overdue/${courseId}/reschedule-week`)
      .set('Authorization', `Bearer ${token}`)
      .send({ topicIds: [t22.id], targetWeekStart: nextWeekStart });
    assert.equal(odWeek.status, 200);
    assert.equal(odWeek.body.updatedTopics.length, 1);

    // Skip prerequisite without confirm -> 409 -> confirm -> restore
    const skipWarn = await request(app)
      .post(`/api/overdue/${courseId}/skip`)
      .set('Authorization', `Bearer ${token}`)
      .send({ topicIds: [t21.id] });
    assert.equal(skipWarn.status, 409);
    assert.equal(skipWarn.body.requiresPrerequisiteConfirm, true);

    const skipOk = await request(app)
      .post(`/api/overdue/${courseId}/skip`)
      .set('Authorization', `Bearer ${token}`)
      .send({ topicIds: [t21.id], confirmPrerequisiteRisk: true });
    assert.equal(skipOk.status, 200);
    assert.deepEqual(skipOk.body.skippedTopicIds, [t21.id]);

    const restoreOk = await request(app)
      .patch(`/api/roadmap/${courseId}/topics/${t21.id}/restore`)
      .set('Authorization', `Bearer ${token}`);
    assert.equal(restoreOk.status, 200);
    assert.equal(restoreOk.body.topic.status, 'pending');

    // 7. Chapter Checkpoint & Final Checkpoint + Revision Roadmap
    const rmNow = await request(app).get(`/api/roadmap/${courseId}`).set('Authorization', `Bearer ${token}`);
    const ch2CpId = rmNow.body.chapters.find((c) => c.code === '2').chapterCheckpoint.id;
    const finalCpId = rmNow.body.finalCheckpoint.id;

    const cpStart = await request(app)
      .post(`/api/checkpoints/${ch2CpId}/start`)
      .set('Authorization', `Bearer ${token}`)
      .send({});
    assert.equal(cpStart.status, 200);
    assert.ok(cpStart.body.expiresAt);

    // Starting same active checkpoint again -> 409 returning active session
    const cpDup = await request(app)
      .post(`/api/checkpoints/${ch2CpId}/start`)
      .set('Authorization', `Bearer ${token}`)
      .send({});
    assert.equal(cpDup.status, 409);
    assert.equal(cpDup.body.attemptId, cpStart.body.attemptId);

    // Submit chapter checkpoint with wrong answers -> weakTopics flagged needs_review
    const cpSubmit = await request(app)
      .post(`/api/checkpoints/attempts/${cpStart.body.attemptId}/submit`)
      .set('Authorization', `Bearer ${token}`)
      .send({
        answers: cpStart.body.questions.map((q) => ({ questionId: q.id, answer: 'WRONG' })),
        autoSubmittedByTimer: false
      });
    assert.equal(cpSubmit.status, 200);
    assert.ok(cpSubmit.body.weakTopics.length > 0);
    assert.ok(cpSubmit.body.weakTopics[0].learnUrl.includes(`/courses/${courseId}/learn/`));

    // Final Checkpoint -> Readiness Score -> Revision Roadmap
    const finalStart = await request(app)
      .post(`/api/checkpoints/${finalCpId}/start`)
      .set('Authorization', `Bearer ${token}`)
      .send({ includeSkipped: true });
    assert.equal(finalStart.status, 200);
    assert.equal(finalStart.body.type, 'final');
    assert.equal(finalStart.body.questions[0].hintLaTeX, undefined); // Hints disabled in Final Exam simulation

    const finalSubmit = await request(app)
      .post(`/api/checkpoints/attempts/${finalStart.body.attemptId}/submit`)
      .set('Authorization', `Bearer ${token}`)
      .send({
        answers: finalStart.body.questions.map((q, idx) => ({
          questionId: q.id,
          answer: idx % 2 === 0 ? 'WRONG' : q.optionsLaTeX?.[0] || 'A'
        })),
        autoSubmittedByTimer: true
      });
    assert.equal(finalSubmit.status, 200);
    assert.equal(typeof finalSubmit.body.readinessScore, 'number');
    assert.ok(Array.isArray(finalSubmit.body.gapReportByChapter));
    assert.equal(finalSubmit.body.canGenerateRevisionRoadmap, true);

    const finalReview = await request(app)
      .get(`/api/checkpoints/attempts/${finalStart.body.attemptId}`)
      .set('Authorization', `Bearer ${token}`);
    assert.equal(finalReview.status, 200);

    const revRoadmap = await request(app)
      .post(`/api/checkpoints/attempts/${finalStart.body.attemptId}/revision-roadmap`)
      .set('Authorization', `Bearer ${token}`)
      .send({ includeSkippedWeakTopics: true });
    assert.equal(revRoadmap.status, 200);
    assert.ok(revRoadmap.body.reviewTopicCount > 0);

    // 8. User Stats & Attempts History
    const stats = await request(app).get('/api/users/me/stats').set('Authorization', `Bearer ${token}`);
    assert.equal(stats.status, 200);
    assert.equal(stats.body.byCourse.length, 1);

    const attempts = await request(app).get('/api/users/me/attempts?page=1&limit=10').set('Authorization', `Bearer ${token}`);
    assert.equal(attempts.status, 200);
    assert.ok(attempts.body.pagination.total >= 3);

    // 9. Optional Cronjobs
    const cronOd = await request(app)
      .post('/api/internal/cron/overdue-daily')
      .set('x-cron-secret', env.cronSecret);
    assert.equal(cronOd.status, 200);
    assert.equal(typeof cronOd.body.scannedUsers, 'number');

    const cronRem = await request(app)
      .post('/api/internal/cron/study-reminders')
      .set('x-cron-secret', env.cronSecret)
      .send({ timeSlot: 'evening' });
    assert.equal(cronRem.status, 200);
    assert.equal(typeof cronRem.body.matchedUsers, 'number');

    // 10. Delete Course
    const delCourse = await request(app)
      .delete(`/api/courses/${courseId}`)
      .set('Authorization', `Bearer ${token}`);
    assert.equal(delCourse.status, 200);
    assert.equal(delCourse.body.deleted, true);
  });

  it('Security Isolation (403 across users), Cascade Reschedule, Private-only JSON course & Upload validation (400)', async () => {
    const userA = await request(app).post('/api/auth/register').send({
      firstName: 'User',
      lastName: 'A',
      username: 'usera',
      email: 'a@hust.edu.vn',
      password: 'Password123'
    });
    const userB = await request(app).post('/api/auth/register').send({
      firstName: 'User',
      lastName: 'B',
      username: 'userb',
      email: 'b@hust.edu.vn',
      password: 'Password123'
    });
    const tokenA = userA.body.accessToken;
    const tokenB = userB.body.accessToken;

    const examDate = addDays(todayStr(), 20);
    const privCourse = await request(app)
      .post('/api/courses')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({
        mode: 'private_only',
        title: 'Vật lý đại cương 1',
        examDateTime: `${examDate}T09:00`,
        dailyStudyMinutes: 45
      });
    assert.equal(privCourse.status, 201);
    assert.equal(privCourse.body.syllabusReady, false);
    const courseId = privCourse.body.course.id;

    // User B cannot access User A's course (403)
    const forbidden = await request(app)
      .get(`/api/courses/${courseId}`)
      .set('Authorization', `Bearer ${tokenB}`);
    assert.equal(forbidden.status, 403);

    // Invalid JSON upload rejected (400)
    const badJson = await request(app)
      .post(`/api/courses/${courseId}/documents`)
      .set('Authorization', `Bearer ${tokenA}`)
      .attach('files', Buffer.from('{ invalid json'), { filename: 'bad.json', contentType: 'application/json' });
    assert.equal(badJson.status, 400);

    // Unsupported file type rejected (400)
    const badExt = await request(app)
      .post(`/api/courses/${courseId}/documents`)
      .set('Authorization', `Bearer ${tokenA}`)
      .attach('files', Buffer.from('hello'), { filename: 'virus.exe', contentType: 'application/octet-stream' });
    assert.equal(badExt.status, 400);

    // Upload valid JSON syllabus -> build -> generate -> cascade reschedule
    const validSyllabus = Buffer.from(
      JSON.stringify({
        title: 'Vật lý đại cương 1',
        chapters: [
          {
            code: '1',
            title: 'Chương 1. Cơ học',
            topics: [
              { id: 'vl-1.1', code: '1.1', title: 'Động học chất điểm', estimatedMinutes: 40, prerequisites: [] },
              { id: 'vl-1.2', code: '1.2', title: 'Động lực học chất điểm', estimatedMinutes: 40, prerequisites: ['vl-1.1'] }
            ]
          }
        ]
      })
    );
    const upOk = await request(app)
      .post(`/api/courses/${courseId}/documents`)
      .set('Authorization', `Bearer ${tokenA}`)
      .attach('files', validSyllabus, { filename: 'vatly.json', contentType: 'application/json' });
    assert.equal(upOk.status, 201);

    const buildRes = await request(app)
      .post(`/api/courses/${courseId}/syllabus/build`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send({});
    assert.equal(buildRes.status, 202);
    await new Promise((r) => setTimeout(r, 30));

    const genRes = await request(app)
      .post(`/api/roadmap/${courseId}/generate`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ assessmentMode: 'self_assess', dailyStudyMinutes: 45 });
    assert.equal(genRes.status, 200);
    const t1 = genRes.body.roadmap.chapters[0].topics[0];

    // Cascade reschedule
    const cascade = await request(app)
      .post(`/api/overdue/${courseId}/reschedule-day`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ topicIds: [t1.id], targetDate: addDays(todayStr(), 2), mode: 'cascade' });
    assert.equal(cascade.status, 200);
    assert.equal(cascade.body.updatedTopics.length, 2);
    assert.equal(cascade.body.examDeadlineCheck.isSafe, true);

    // Restore non-skipped topic -> 400
    const badRestore = await request(app)
      .patch(`/api/roadmap/${courseId}/topics/${t1.id}/restore`)
      .set('Authorization', `Bearer ${tokenA}`);
    assert.equal(badRestore.status, 400);
  });
});
