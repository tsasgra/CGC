import { db } from '../libs/db.js';
import { AppError } from '../utils/errorHandler.js';

export async function requireCourseOwner(req, _res, next) {
  try {
    const { courseId } = req.params;
    const course = await db.findOne('courses', { id: courseId });
    if (!course) {
      throw new AppError(404, 'Không tìm thấy khóa học', null, 'COURSE_NOT_FOUND');
    }
    if (course.user_id !== req.userId) {
      throw new AppError(403, 'Bạn không có quyền truy cập khóa học này', null, 'FORBIDDEN');
    }
    req.course = course;
    next();
  } catch (err) {
    next(err);
  }
}

export async function requireTopicOwner(req, _res, next) {
  try {
    const { topicId } = req.params;
    const topic = await db.findOne('roadmap_topics', { id: topicId });
    if (!topic) {
      throw new AppError(404, 'Không tìm thấy chủ đề học tập', null, 'TOPIC_NOT_FOUND');
    }
    const course = await db.findOne('courses', { id: topic.course_id });
    if (!course) {
      throw new AppError(404, 'Không tìm thấy khóa học của chủ đề này', null, 'COURSE_NOT_FOUND');
    }
    if (course.user_id !== req.userId) {
      throw new AppError(403, 'Bạn không có quyền truy cập chủ đề này', null, 'FORBIDDEN');
    }
    req.topic = topic;
    req.course = course;
    next();
  } catch (err) {
    next(err);
  }
}

export async function requireAttemptOwner(req, _res, next) {
  try {
    const { attemptId } = req.params;
    const attempt = await db.findOne('assessment_attempts', { id: attemptId });
    if (!attempt) {
      throw new AppError(404, 'Không tìm thấy lượt làm bài', null, 'ATTEMPT_NOT_FOUND');
    }
    if (attempt.user_id !== req.userId) {
      throw new AppError(403, 'Bạn không có quyền xem lượt làm bài này', null, 'FORBIDDEN');
    }
    req.attempt = attempt;
    next();
  } catch (err) {
    next(err);
  }
}

export async function requireCheckpointOwner(req, _res, next) {
  try {
    const { checkpointId } = req.params;
    const checkpoint = await db.findOne('checkpoints', { id: checkpointId });
    if (!checkpoint) {
      throw new AppError(404, 'Không tìm thấy bài Checkpoint', null, 'CHECKPOINT_NOT_FOUND');
    }
    const course = await db.findOne('courses', { id: checkpoint.course_id });
    if (!course) {
      throw new AppError(404, 'Không tìm thấy khóa học của Checkpoint', null, 'COURSE_NOT_FOUND');
    }
    if (course.user_id !== req.userId) {
      throw new AppError(403, 'Bạn không có quyền truy cập Checkpoint này', null, 'FORBIDDEN');
    }
    req.checkpoint = checkpoint;
    req.course = course;
    next();
  } catch (err) {
    next(err);
  }
}
