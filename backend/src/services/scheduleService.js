import { db } from '../libs/db.js';
import { AppError } from '../utils/errorHandler.js';
import { isValidDateStr, toDateStr, todayStr } from '../utils/dateUtils.js';
import {
  formatWeeklyTemplate,
  getUserScheduleData,
  recalculateUserActiveCourses
} from './roadmapScheduler.js';

export const scheduleService = {
  async getSchedule(userId, { from, to } = {}) {
    if (from && !isValidDateStr(from)) {
      throw new AppError(400, 'Tham số from phải có định dạng YYYY-MM-DD');
    }
    if (to && !isValidDateStr(to)) {
      throw new AppError(400, 'Tham số to phải có định dạng YYYY-MM-DD');
    }
    if (from && to && from > to) {
      throw new AppError(400, 'Tham số from phải nhỏ hơn hoặc bằng to');
    }

    const data = await getUserScheduleData(userId);
    const filteredOverrides = data.dailyOverrides
      .filter((ov) => {
        const d = toDateStr(ov.override_date);
        if (from && d < from) return false;
        if (to && d > to) return false;
        return true;
      })
      .map((ov) => ({
        date: toDateStr(ov.override_date),
        availableMinutes: Number(ov.available_minutes),
        note: ov.note || ''
      }));

    return {
      defaultDailyMinutes: data.defaultDailyMinutes,
      weeklyTemplate: data.weeklyTemplate,
      dailyOverrides: filteredOverrides
    };
  },

  async updateWeekly(userId, body) {
    const existing = await db.findOne('schedule_templates', { user_id: userId });
    const current = formatWeeklyTemplate(existing);
    const dayKeys = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];

    const next = { ...current };
    let defaultDailyMinutes = body.defaultDailyMinutes ?? Number(existing?.default_daily_minutes ?? 45);

    // If defaultDailyMinutes is passed, apply it to active study days unless individual days are explicitly specified
    if (body.defaultDailyMinutes !== undefined) {
      for (const k of dayKeys) {
        if (body[k] === undefined) {
          next[k] = current[k] === 0 && existing ? 0 : body.defaultDailyMinutes;
        }
      }
    }

    for (const k of dayKeys) {
      if (body[k] !== undefined) {
        next[k] = body[k];
      }
    }

    const saved = await db.upsert(
      'schedule_templates',
      {
        user_id: userId,
        default_daily_minutes: defaultDailyMinutes,
        ...next
      },
      'user_id'
    );

    const recalculatedCourses = await recalculateUserActiveCourses(userId);
    return {
      weeklyTemplate: formatWeeklyTemplate(saved),
      recalculatedCourses
    };
  },

  async upsertDailyOverride(userId, dateStr, { availableMinutes, note = '' }) {
    if (!isValidDateStr(dateStr)) {
      throw new AppError(400, 'Ngày ghi đè phải đúng định dạng YYYY-MM-DD');
    }
    if (dateStr < todayStr()) {
      throw new AppError(400, 'Không thể ghi đè lịch rảnh cho ngày trong quá khứ');
    }

    const saved = await db.upsert(
      'schedule_overrides',
      {
        user_id: userId,
        override_date: dateStr,
        available_minutes: availableMinutes,
        note
      },
      ['user_id', 'override_date']
    );

    const recalculatedCourses = await recalculateUserActiveCourses(userId);
    return {
      override: {
        date: toDateStr(saved.override_date),
        availableMinutes: Number(saved.available_minutes),
        note: saved.note || ''
      },
      recalculatedCourses
    };
  },

  async deleteDailyOverride(userId, dateStr) {
    if (!isValidDateStr(dateStr)) {
      throw new AppError(400, 'Ngày phải đúng định dạng YYYY-MM-DD');
    }
    const existing = await db.findOne('schedule_overrides', {
      user_id: userId,
      override_date: dateStr
    });
    if (!existing) {
      throw new AppError(404, 'Không tồn tại ghi đè lịch cho ngày này', null, 'OVERRIDE_NOT_FOUND');
    }

    await db.remove('schedule_overrides', { id: existing.id });
    const recalculatedCourses = await recalculateUserActiveCourses(userId);
    return {
      deletedDate: dateStr,
      recalculatedCourses
    };
  }
};
