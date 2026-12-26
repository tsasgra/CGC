import { db } from '../libs/db.js';
import { AppError, asyncHandler } from '../utils/errorHandler.js';

function formatBaseCourse(row) {
  return {
    id: row.id,
    code: row.code,
    title: row.title,
    symbol: row.symbol,
    accentColor: row.accent_color,
    description: row.description || '',
    subject: row.subject || 'Toán đại cương',
    chapterCount: Number(row.chapter_count || 0),
    topicCount: Number(row.topic_count || 0),
    estimatedTotalMinutes: Number(row.estimated_total_minutes || 0),
    hasSampleSyllabus: true,
    pdfUrl: row.pdf_url || ''
  };
}

export const libraryController = {
  listCourses: asyncHandler(async (req, res) => {
    const { search, subject } = req.query;
    if ((search && typeof search !== 'string') || (subject && typeof subject !== 'string')) {
      throw new AppError(400, 'Tham số query không hợp lệ');
    }

    let rows = await db.findMany('base_courses', {}, { orderBy: 'created_at', ascending: true });
    if (search) {
      const q = search.trim().toLowerCase();
      rows = rows.filter(
        (r) =>
          r.title.toLowerCase().includes(q) ||
          r.code.toLowerCase().includes(q) ||
          (r.description || '').toLowerCase().includes(q)
      );
    }
    if (subject) {
      const subj = subject.trim().toLowerCase();
      rows = rows.filter((r) => (r.subject || '').toLowerCase().includes(subj));
    }

    res.status(200).json({
      courses: rows.map(formatBaseCourse)
    });
  }),

  getCourseDetail: asyncHandler(async (req, res) => {
    const { baseCourseId } = req.params;
    const row = await db.findOne('base_courses', { id: baseCourseId });
    if (!row) {
      throw new AppError(404, 'Không tìm thấy môn học mẫu', null, 'BASE_COURSE_NOT_FOUND');
    }

    res.status(200).json({
      course: formatBaseCourse(row),
      baseSyllabusTree: row.base_syllabus_tree || { chapters: [] }
    });
  })
};
