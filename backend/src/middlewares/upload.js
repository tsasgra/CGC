import multer from 'multer';
import path from 'node:path';
import { env } from '../config/env.js';
import { AppError } from '../utils/errorHandler.js';

const AVATAR_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

const DOC_MIME_MAP = {
  'application/pdf': 'pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'docx',
  'image/jpeg': 'image',
  'image/jpg': 'image',
  'image/png': 'image',
  'image/webp': 'image',
  'application/json': 'json',
  'text/json': 'json'
};

const DOC_EXT_MAP = {
  '.pdf': 'pdf',
  '.docx': 'docx',
  '.jpg': 'image',
  '.jpeg': 'image',
  '.png': 'image',
  '.webp': 'image',
  '.json': 'json'
};

export function detectDocumentType(file) {
  if (!file) return null;
  if (DOC_MIME_MAP[file.mimetype]) return DOC_MIME_MAP[file.mimetype];
  const ext = path.extname(file.originalname || '').toLowerCase();
  return DOC_EXT_MAP[ext] || null;
}

const storage = multer.memoryStorage();

export const uploadAvatar = multer({
  storage,
  limits: {
    fileSize: env.maxAvatarSizeBytes,
    files: 1
  },
  fileFilter: (_req, file, cb) => {
    if (!AVATAR_MIME_TYPES.has(file.mimetype)) {
      return cb(new AppError(400, 'Chỉ hỗ trợ ảnh đại diện định dạng JPG, PNG hoặc WEBP', null, 'INVALID_FILE_TYPE'));
    }
    return cb(null, true);
  }
}).single('file');

const rawCourseDocsUpload = multer({
  storage,
  limits: {
    fileSize: env.maxDocSizeBytes,
    files: env.maxDocsPerCourse
  },
  fileFilter: (_req, file, cb) => {
    const docType = detectDocumentType(file);
    if (!docType) {
      return cb(
        new AppError(
          400,
          `Định dạng tệp "${file.originalname}" không được hỗ trợ. Chỉ chấp nhận PDF, DOCX, JPG, PNG, WEBP hoặc JSON.`,
          null,
          'INVALID_FILE_TYPE'
        )
      );
    }
    return cb(null, true);
  }
}).any();

export function uploadCourseDocs(req, res, next) {
  rawCourseDocsUpload(req, res, (err) => {
    if (err) return next(err);
    const files = (req.files || []).filter(
      (f) => f.fieldname === 'files' || f.fieldname === 'files[]' || f.fieldname === 'file'
    );
    req.uploadedFiles = files;
    return next();
  });
}
