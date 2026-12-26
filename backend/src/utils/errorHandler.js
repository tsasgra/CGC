import { ZodError } from 'zod';
import multer from 'multer';
import { env } from '../config/env.js';

export class AppError extends Error {
  constructor(statusCode, message, payload = null, code = null) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.payload = payload;
    this.code = code;
    Error.captureStackTrace?.(this, this.constructor);
  }
}

export const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

export const notFoundHandler = (req, res) => {
  res.status(404).json({
    error: 'NOT_FOUND',
    message: `Route ${req.method} ${req.originalUrl} không tồn tại`
  });
};

export const globalErrorHandler = (err, req, res, _next) => {
  if (err instanceof AppError) {
    const body = {
      error: err.code || 'APP_ERROR',
      message: err.message
    };
    if (err.payload && typeof err.payload === 'object') {
      Object.assign(body, err.payload);
    }
    return res.status(err.statusCode).json(body);
  }

  if (err instanceof ZodError) {
    return res.status(400).json({
      error: 'VALIDATION_ERROR',
      message: 'Dữ liệu đầu vào không hợp lệ',
      details: err.errors.map((e) => ({
        path: e.path.join('.'),
        message: e.message
      }))
    });
  }

  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(413).json({
        error: 'FILE_TOO_LARGE',
        message: 'Dung lượng tệp vượt quá giới hạn cho phép'
      });
    }
    if (err.code === 'LIMIT_FILE_COUNT' || err.code === 'LIMIT_UNEXPECTED_FILE') {
      return res.status(429).json({
        error: 'TOO_MANY_FILES',
        message: 'Số lượng tệp vượt quá giới hạn cho phép'
      });
    }
    return res.status(400).json({
      error: 'UPLOAD_ERROR',
      message: err.message
    });
  }

  if (err?.type === 'entity.parse.failed' || (err instanceof SyntaxError && err.status === 400)) {
    return res.status(400).json({
      error: 'INVALID_JSON',
      message: 'JSON body không hợp lệ'
    });
  }

  if (err?.name === 'JsonWebTokenError' || err?.name === 'TokenExpiredError') {
    return res.status(401).json({
      error: 'UNAUTHORIZED',
      message: 'Token không hợp lệ hoặc đã hết hạn'
    });
  }

  if (!env.isTest) {
    console.error('[ErrorHandler]', err);
  }

  return res.status(500).json({
    error: 'INTERNAL_SERVER_ERROR',
    message: env.isProd ? 'Đã xảy ra lỗi hệ thống' : (err?.message || 'Internal Server Error')
  });
};
