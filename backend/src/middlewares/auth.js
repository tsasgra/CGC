import { verifyAccessToken } from '../utils/tokenUtils.js';
import { AppError } from '../utils/errorHandler.js';
import { db } from '../libs/db.js';

function extractBearerToken(req) {
  const header = req.headers.authorization;
  if (!header || typeof header !== 'string') return null;
  const [scheme, token] = header.split(' ');
  if (scheme?.toLowerCase() !== 'bearer' || !token) return null;
  return token.trim();
}

export async function requireAuth(req, _res, next) {
  try {
    const token = extractBearerToken(req);
    if (!token) {
      throw new AppError(401, 'Vui lòng đăng nhập để tiếp tục', null, 'UNAUTHORIZED');
    }
    let decoded;
    try {
      decoded = verifyAccessToken(token);
    } catch {
      throw new AppError(401, 'Access Token không hợp lệ hoặc đã hết hạn', null, 'TOKEN_EXPIRED');
    }

    const user = await db.findOne('users', { id: decoded.sub });
    if (!user) {
      throw new AppError(401, 'Tài khoản không còn tồn tại', null, 'UNAUTHORIZED');
    }

    req.userId = user.id;
    req.user = user;
    next();
  } catch (err) {
    next(err);
  }
}

export async function optionalAuth(req, _res, next) {
  try {
    const token = extractBearerToken(req);
    if (!token) return next();
    try {
      const decoded = verifyAccessToken(token);
      const user = await db.findOne('users', { id: decoded.sub });
      if (user) {
        req.userId = user.id;
        req.user = user;
      }
    } catch {
      // Ignore invalid optional token
    }
    return next();
  } catch (err) {
    return next(err);
  }
}
