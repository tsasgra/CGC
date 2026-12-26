import rateLimit from 'express-rate-limit';
import { env } from '../config/env.js';

function createLimiter({ windowMs, max, message }) {
  return rateLimit({
    windowMs,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    skip: (req) => env.isTest && req.headers['x-test-enforce-ratelimit'] !== 'true',
    handler: (_req, res) => {
      res.status(429).json({
        error: 'TOO_MANY_REQUESTS',
        message
      });
    }
  });
}

export const loginRateLimiter = createLimiter({
  windowMs: 15 * 60 * 1000,
  max: 15,
  message: 'Đăng nhập sai quá nhiều lần. Vui lòng thử lại sau 15 phút.'
});

export const forgotPasswordRateLimiter = createLimiter({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: 'Gửi yêu cầu khôi phục mật khẩu quá nhanh. Vui lòng thử lại sau.'
});

export const topicQaRateLimiter = createLimiter({
  windowMs: 60 * 1000,
  max: 10,
  message: 'Bạn đang đặt câu hỏi AI quá nhanh. Vui lòng chờ 1 phút.'
});
