import bcrypt from 'bcryptjs';
import crypto from 'node:crypto';
import { OAuth2Client } from 'google-auth-library';
import { db } from '../libs/db.js';
import { env } from '../config/env.js';
import { AppError } from '../utils/errorHandler.js';
import {
  generateRandomToken,
  hashToken,
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken
} from '../utils/tokenUtils.js';
import { mailService } from './mailService.js';

const BCRYPT_ROUNDS = 10;

export function sanitizeUser(user) {
  if (!user) return null;
  return {
    id: user.id,
    username: user.username,
    email: user.email,
    firstName: user.first_name,
    lastName: user.last_name,
    displayName: user.display_name,
    avatarUrl: user.avatar_url || null,
    school: user.school || null,
    major: user.major || null,
    onboardingCompleted: Boolean(user.onboarding_completed),
    notificationSettings: user.notification_settings || {
      dailyStudyReminder: false,
      overdueEndOfDayAlert: false,
      timezone: 'Asia/Ho_Chi_Minh'
    }
  };
}

async function issueSessionTokens(user, meta = {}) {
  const accessToken = signAccessToken({ sub: user.id, username: user.username });
  const refreshToken = signRefreshToken({ sub: user.id });
  const expiresAt = new Date(Date.now() + env.jwtRefreshExpiresDays * 24 * 60 * 60 * 1000).toISOString();

  await db.insert('refresh_tokens', {
    user_id: user.id,
    token_hash: hashToken(refreshToken),
    user_agent: meta.userAgent || null,
    ip_address: meta.ip || null,
    expires_at: expiresAt,
    revoked_at: null
  });

  return { accessToken, refreshToken };
}

export const authService = {
  async register({ firstName, lastName, username, email, password }, meta = {}) {
    const normalizedEmail = email.trim().toLowerCase();
    const normalizedUsername = username.trim().toLowerCase();

    const allUsers = await db.findMany('users');
    const duplicate = allUsers.find(
      (u) => u.email.toLowerCase() === normalizedEmail || u.username.toLowerCase() === normalizedUsername
    );
    if (duplicate) {
      const field = duplicate.email.toLowerCase() === normalizedEmail ? 'Email' : 'Username';
      throw new AppError(409, `${field} đã tồn tại trong hệ thống`, null, 'USER_ALREADY_EXISTS');
    }

    const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
    const displayName = `${firstName.trim()} ${lastName.trim()}`.trim();

    const user = await db.insert('users', {
      first_name: firstName.trim(),
      last_name: lastName.trim(),
      display_name: displayName,
      username: normalizedUsername,
      email: normalizedEmail,
      password_hash: passwordHash,
      avatar_url: null,
      school: null,
      major: null,
      is_guest: false,
      onboarding_completed: false,
      notification_settings: {
        dailyStudyReminder: false,
        overdueEndOfDayAlert: false,
        timezone: 'Asia/Ho_Chi_Minh'
      }
    });

    const { accessToken, refreshToken } = await issueSessionTokens(user, meta);
    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        displayName: user.display_name,
        onboardingCompleted: false
      }
    };
  },

  async login({ identifier, password }, meta = {}) {
    const key = identifier.trim().toLowerCase();
    const users = await db.findMany('users');
    const user = users.find(
      (u) => u.email.toLowerCase() === key || u.username.toLowerCase() === key
    );

    if (!user || !user.password_hash) {
      throw new AppError(401, 'Sai username/email hoặc mật khẩu', null, 'INVALID_CREDENTIALS');
    }

    const matched = await bcrypt.compare(password, user.password_hash);
    if (!matched) {
      throw new AppError(401, 'Sai username/email hoặc mật khẩu', null, 'INVALID_CREDENTIALS');
    }

    const { accessToken, refreshToken } = await issueSessionTokens(user, meta);
    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        displayName: user.display_name,
        avatarUrl: user.avatar_url || null,
        onboardingCompleted: Boolean(user.onboarding_completed)
      }
    };
  },

  async logout(rawRefreshToken) {
    if (!rawRefreshToken) {
      throw new AppError(401, 'Không tìm thấy phiên đăng nhập hợp lệ', null, 'NO_SESSION');
    }
    const tokenHash = hashToken(rawRefreshToken);
    const record = await db.findOne('refresh_tokens', { token_hash: tokenHash });
    if (!record || record.revoked_at) {
      throw new AppError(401, 'Phiên đăng nhập không hợp lệ hoặc đã đăng xuất', null, 'INVALID_SESSION');
    }
    await db.updateOne('refresh_tokens', { id: record.id }, { revoked_at: new Date().toISOString() });
    return { message: 'Đăng xuất thành công' };
  },

  async refresh(rawRefreshToken, meta = {}) {
    if (!rawRefreshToken) {
      throw new AppError(401, 'Không tìm thấy refreshToken trong cookie', null, 'MISSING_REFRESH_TOKEN');
    }

    let decoded;
    try {
      decoded = verifyRefreshToken(rawRefreshToken);
    } catch {
      throw new AppError(403, 'Refresh Token hết hạn hoặc không hợp lệ', null, 'INVALID_REFRESH_TOKEN');
    }

    const tokenHash = hashToken(rawRefreshToken);
    const record = await db.findOne('refresh_tokens', { token_hash: tokenHash });
    if (!record || record.revoked_at || new Date(record.expires_at).getTime() <= Date.now()) {
      throw new AppError(403, 'Refresh Token đã hết hạn hoặc bị thu hồi', null, 'REVOKED_REFRESH_TOKEN');
    }

    const user = await db.findOne('users', { id: decoded.sub });
    if (!user) {
      throw new AppError(403, 'Tài khoản không còn tồn tại', null, 'USER_NOT_FOUND');
    }

    // Rotate refresh token
    await db.updateOne('refresh_tokens', { id: record.id }, { revoked_at: new Date().toISOString() });
    const { accessToken, refreshToken } = await issueSessionTokens(user, meta);
    return { accessToken, refreshToken };
  },

  async forgotPassword({ email }) {
    const normalizedEmail = email.trim().toLowerCase();
    const users = await db.findMany('users');
    const user = users.find((u) => u.email.toLowerCase() === normalizedEmail);

    let devResetToken;
    if (user) {
      const rawToken = generateRandomToken(32);
      const expiresAt = new Date(Date.now() + 15 * 60 * 1000).toISOString();
      await db.insert('password_reset_tokens', {
        user_id: user.id,
        token_hash: hashToken(rawToken),
        expires_at: expiresAt,
        used_at: null
      });
      await mailService.sendPasswordResetEmail({
        to: user.email,
        displayName: user.display_name,
        resetToken: rawToken
      });
      if (env.isTest) {
        devResetToken = rawToken;
      }
    }

    return {
      message: 'Nếu email tồn tại trong hệ thống, liên kết đặt lại mật khẩu đã được gửi.',
      ...(devResetToken ? { _testResetToken: devResetToken } : {})
    };
  },

  async resetPassword({ token, newPassword }) {
    const tokenHash = hashToken(token);
    const record = await db.findOne('password_reset_tokens', { token_hash: tokenHash });
    if (!record) {
      throw new AppError(400, 'Liên kết đặt lại mật khẩu không hợp lệ', null, 'INVALID_RESET_TOKEN');
    }
    if (record.used_at || new Date(record.expires_at).getTime() <= Date.now()) {
      throw new AppError(410, 'Liên kết đặt lại mật khẩu đã hết hạn hoặc đã được sử dụng', null, 'EXPIRED_RESET_TOKEN');
    }

    const passwordHash = await bcrypt.hash(newPassword, BCRYPT_ROUNDS);
    const nowIso = new Date().toISOString();

    await db.updateOne('users', { id: record.user_id }, { password_hash: passwordHash });
    await db.updateOne('password_reset_tokens', { id: record.id }, { used_at: nowIso });
    // Revoke all existing refresh sessions for security
    await db.update('refresh_tokens', { user_id: record.user_id, revoked_at: { isNull: true } }, { revoked_at: nowIso });

    return { message: 'Đặt lại mật khẩu thành công. Vui lòng đăng nhập lại.' };
  },

  async googleLogin({ idToken }, meta = {}) {
    if (!env.googleClientId) {
      throw new AppError(401, 'Google OAuth chưa được cấu hình (thiếu GOOGLE_CLIENT_ID)', null, 'GOOGLE_OAUTH_DISABLED');
    }

    let payload;
    try {
      const client = new OAuth2Client(env.googleClientId);
      const ticket = await client.verifyIdToken({
        idToken,
        audience: env.googleClientId
      });
      payload = ticket.getPayload();
    } catch {
      throw new AppError(401, 'Google token không hợp lệ', null, 'INVALID_GOOGLE_TOKEN');
    }

    if (!payload?.email || !payload?.sub) {
      throw new AppError(401, 'Không lấy được thông tin từ Google token', null, 'INVALID_GOOGLE_TOKEN');
    }

    const email = payload.email.toLowerCase();
    const users = await db.findMany('users');
    let user = users.find((u) => u.google_sub === payload.sub || u.email.toLowerCase() === email);

    if (!user) {
      const firstName = payload.given_name || 'Sinh viên';
      const lastName = payload.family_name || 'MiuLearn';
      const baseUsername = email.split('@')[0].replace(/[^a-zA-Z0-9._-]/g, '') || 'user';
      const username = `${baseUsername}_${crypto.randomBytes(3).toString('hex')}`;
      user = await db.insert('users', {
        first_name: firstName,
        last_name: lastName,
        display_name: payload.name || `${firstName} ${lastName}`.trim(),
        username,
        email,
        password_hash: null,
        google_sub: payload.sub,
        avatar_url: payload.picture || null,
        school: null,
        major: null,
        is_guest: false,
        onboarding_completed: false,
        notification_settings: {
          dailyStudyReminder: false,
          overdueEndOfDayAlert: false,
          timezone: 'Asia/Ho_Chi_Minh'
        }
      });
    } else if (!user.google_sub) {
      user = await db.updateOne('users', { id: user.id }, { google_sub: payload.sub });
    }

    const { accessToken, refreshToken } = await issueSessionTokens(user, meta);
    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        displayName: user.display_name,
        avatarUrl: user.avatar_url || null,
        onboardingCompleted: Boolean(user.onboarding_completed)
      }
    };
  },

  async createGuestDemoUser(meta = {}) {
    const suffix = crypto.randomBytes(4).toString('hex');
    const user = await db.insert('users', {
      first_name: 'Minh',
      last_name: 'Anh',
      display_name: 'Minh Anh',
      username: `demo_${suffix}`,
      email: `demo_${suffix}@demo.miulearn.local`,
      password_hash: null,
      avatar_url: null,
      school: 'Đại học Bách Khoa Hà Nội',
      major: 'Khoa học Máy tính',
      is_guest: true,
      onboarding_completed: true,
      notification_settings: {
        dailyStudyReminder: false,
        overdueEndOfDayAlert: false,
        timezone: 'Asia/Ho_Chi_Minh'
      }
    });

    await db.insert('onboarding_profiles', {
      user_id: user.id,
      learner_type: 'student_year_1',
      goal_level: 'good',
      study_style: 'daily_even',
      preferred_time_slot: 'evening',
      prior_knowledge_note: 'Đã học Chương 1 Hàm số và giới hạn và bài 2.1 Định nghĩa đạo hàm.'
    });

    await db.insert('schedule_templates', {
      user_id: user.id,
      default_daily_minutes: 45,
      mon: 45,
      tue: 45,
      wed: 45,
      thu: 45,
      fri: 45,
      sat: 60,
      sun: 60
    });

    const { accessToken, refreshToken } = await issueSessionTokens(user, meta);
    return { user, accessToken, refreshToken };
  }
};
