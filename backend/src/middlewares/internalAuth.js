import crypto from 'node:crypto';
import { env } from '../config/env.js';
import { AppError } from '../utils/errorHandler.js';

function safeCompare(actual, expected) {
  if (!actual || !expected) return false;
  const a = Buffer.from(String(actual));
  const b = Buffer.from(String(expected));
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function requireInternalApiKey(req, _res, next) {
  const apiKey = req.headers['x-internal-api-key'];
  if (!safeCompare(apiKey, env.internalApiKey)) {
    return next(new AppError(401, 'Thiếu hoặc sai x-internal-api-key', null, 'INVALID_INTERNAL_KEY'));
  }
  return next();
}

export function requireCronSecret(req, _res, next) {
  const secret = req.headers['x-cron-secret'];
  if (!safeCompare(secret, env.cronSecret)) {
    return next(new AppError(401, 'Thiếu hoặc sai x-cron-secret', null, 'INVALID_CRON_SECRET'));
  }
  return next();
}
