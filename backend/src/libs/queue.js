import { db } from './db.js';
import { aiClient } from './aiClient.js';
import { env } from '../config/env.js';

function inferDocumentRoleLocally(fileName, mimeType) {
  const lower = String(fileName || '').toLowerCase();
  if (mimeType === 'application/json' || lower.endsWith('.json')) {
    return 'syllabus_json';
  }
  if (
    lower.includes('de-cuong') ||
    lower.includes('decuong') ||
    lower.includes('exam') ||
    lower.includes('de-thi') ||
    lower.includes('outline')
  ) {
    return 'exam_outline';
  }
  return 'supplementary';
}

/**
 * DB-backed async job dispatcher (works without external Redis/BullMQ on Render Free Tier,
 * while tracking every job in PostgreSQL `background_jobs` for FE polling & AI callbacks).
 */
export const jobQueue = {
  async createJob({ userId, courseId, documentId = null, type }) {
    return db.insert('background_jobs', {
      user_id: userId,
      course_id: courseId,
      document_id: documentId,
      type,
      status: 'queued',
      progress: 0,
      result: null,
      error_message: null
    });
  },

  async dispatchDocumentIngest({ job, doc, fileUrl, parsedSyllabusJson = null }) {
    const callbackUrl = `${env.backendPublicUrl}/api/internal/ai-callback`;
    await db.updateOne('background_jobs', { id: job.id }, { status: 'processing', progress: 20 });

    const payload = {
      jobId: job.id,
      userId: doc.user_id,
      courseId: doc.course_id,
      documentId: doc.id,
      fileUrl,
      mimeType: doc.mime_type,
      fileName: doc.file_name,
      fileRole: doc.file_role,
      callbackUrl
    };

    try {
      const res = await aiClient.ingestDocument(payload);
      if (res?._mockFallback) {
        const detectedRole =
          doc.file_role === 'auto' ? inferDocumentRoleLocally(doc.file_name, doc.mime_type) : doc.file_role;

        await db.updateOne(
          'course_documents',
          { id: doc.id },
          {
            file_role: detectedRole,
            status: 'ready',
            parsed_metadata: parsedSyllabusJson ? { parsedSyllabusJson } : { chunksEmbedded: 4 }
          }
        );
        await db.updateOne(
          'background_jobs',
          { id: job.id },
          {
            status: 'completed',
            progress: 100,
            result: {
              documentId: doc.id,
              detectedRole,
              pageCount: doc.page_count || 1,
              chunksEmbedded: 4,
              ...(parsedSyllabusJson ? { parsedSyllabusJson } : {})
            }
          }
        );
      }
    } catch (err) {
      await db.updateOne('course_documents', { id: doc.id }, { status: 'failed', error_message: err.message });
      await db.updateOne('background_jobs', { id: job.id }, { status: 'failed', progress: 100, error_message: err.message });
    }
  },

  async dispatchSyllabusBuild({ job, course, documents }) {
    await db.updateOne('background_jobs', { id: job.id }, { status: 'processing', progress: 25 });

    const privateDocuments = documents.map((d) => ({
      id: d.id,
      fileName: d.file_name,
      fileRole: d.file_role
    }));

    const runAsync = async () => {
      try {
        // Fast-path: if a validated syllabus JSON document was uploaded, merge/apply it cleanly
        const jsonDoc = documents.find((d) => d.file_type === 'json' && d.parsed_metadata?.parsedSyllabusJson);
        if (course.mode === 'private_only' && jsonDoc) {
          const tree = jsonDoc.parsed_metadata.parsedSyllabusJson;
          await db.updateOne('courses', { id: course.id }, { syllabus_tree: tree });
          await db.updateOne(
            'background_jobs',
            { id: job.id },
            { status: 'completed', progress: 100, result: { syllabusTree: tree, aiGenerated: false } }
          );
          return;
        }

        // Omit callbackUrl here because Backend awaits the synchronous response and persists results directly,
        // avoiding double-write races with /api/internal/ai-callback.
        if (course.mode === 'private_only') {
          const result = await aiClient.buildSyllabusFromScratch({
            jobId: job.id,
            userId: course.user_id,
            courseId: course.id,
            courseTitle: course.title,
            privateDocuments
          });
          if (result?.syllabusTree) {
            await db.updateOne('courses', { id: course.id }, { syllabus_tree: result.syllabusTree });
            await db.updateOne(
              'background_jobs',
              { id: job.id },
              { status: 'completed', progress: 100, result }
            );
          }
        } else {
          const result = await aiClient.mergeSyllabus({
            jobId: job.id,
            userId: course.user_id,
            courseId: course.id,
            baseSyllabusTree: course.syllabus_tree || { chapters: [] },
            privateDocuments
          });
          if (result?.mergedSyllabusTree) {
            await db.updateOne('courses', { id: course.id }, { syllabus_tree: result.mergedSyllabusTree });
            await db.updateOne(
              'background_jobs',
              { id: job.id },
              { status: 'completed', progress: 100, result }
            );
          }
        }
      } catch (err) {
        await db.updateOne(
          'background_jobs',
          { id: job.id },
          { status: 'failed', progress: 100, error_message: err.message }
        );
      }
    };

    // On Vercel serverless, await execution so the function isn't frozen before AI dispatch finishes;
    // on persistent Node servers, run via setImmediate so 202 returns immediately.
    if (process.env.VERCEL) {
      await runAsync();
    } else {
      setImmediate(runAsync);
    }
  }
};
