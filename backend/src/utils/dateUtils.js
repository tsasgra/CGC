import dayjs from 'dayjs';
import customParseFormat from 'dayjs/plugin/customParseFormat.js';

dayjs.extend(customParseFormat);

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

const WEEKDAY_KEYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
const DAY_LABELS_VI = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];

export function todayStr(refDate = new Date()) {
  return dayjs(refDate).format('YYYY-MM-DD');
}

export function isValidDateStr(str) {
  if (typeof str !== 'string' || !DATE_RE.test(str)) return false;
  return dayjs(str, 'YYYY-MM-DD', true).isValid();
}

/**
 * Parses `YYYY-MM-DD`, `YYYY-MM-DDTHH:mm`, or ISO 8601 strings into an ISO string.
 * Bare dates default to 08:00:00 local time (matching exam schedule display e.g. 09/01/2027 08:00).
 */
export function parseExamDateTime(input) {
  if (!input || typeof input !== 'string') return null;
  const trimmed = input.trim();
  if (DATE_RE.test(trimmed)) {
    const parsed = dayjs(`${trimmed}T08:00:00`);
    return parsed.isValid() ? parsed.toISOString() : null;
  }
  const parsed = dayjs(trimmed);
  return parsed.isValid() ? parsed.toISOString() : null;
}

export function toDateStr(isoOrDate) {
  if (!isoOrDate) return null;
  if (typeof isoOrDate === 'string' && DATE_RE.test(isoOrDate)) return isoOrDate;
  const d = dayjs(isoOrDate);
  return d.isValid() ? d.format('YYYY-MM-DD') : null;
}

export function addDays(dateStr, days) {
  return dayjs(dateStr, 'YYYY-MM-DD').add(days, 'day').format('YYYY-MM-DD');
}

export function diffDays(fromDateStr, toDateStrVal) {
  const a = dayjs(fromDateStr, 'YYYY-MM-DD').startOf('day');
  const b = dayjs(toDateStrVal, 'YYYY-MM-DD').startOf('day');
  return b.diff(a, 'day');
}

export function daysUntilExam(examDateTime, refDateStr = todayStr()) {
  const examDate = toDateStr(examDateTime);
  if (!examDate) return 0;
  return Math.max(0, diffDays(refDateStr, examDate));
}

export function getWeekdayKey(dateStr) {
  const dow = dayjs(dateStr, 'YYYY-MM-DD').day();
  return WEEKDAY_KEYS[dow];
}

export function getDayLabelVi(dateStr) {
  const dow = dayjs(dateStr, 'YYYY-MM-DD').day();
  return DAY_LABELS_VI[dow];
}

/**
 * Returns Monday (YYYY-MM-DD) of the week containing `dateStr`.
 */
export function getWeekStartMonday(dateStr) {
  const d = dayjs(dateStr, 'YYYY-MM-DD');
  const dow = d.day(); // 0=Sun, 1=Mon, ..., 6=Sat
  const offset = dow === 0 ? -6 : 1 - dow;
  return d.add(offset, 'day').format('YYYY-MM-DD');
}

export function enumerateDates(startDateStr, endDateStr) {
  const res = [];
  let cur = dayjs(startDateStr, 'YYYY-MM-DD');
  const end = dayjs(endDateStr, 'YYYY-MM-DD');
  while (cur.isBefore(end) || cur.isSame(end, 'day')) {
    res.push(cur.format('YYYY-MM-DD'));
    cur = cur.add(1, 'day');
  }
  return res;
}

export function isValidTimezone(tz) {
  if (!tz || typeof tz !== 'string') return false;
  try {
    Intl.DateTimeFormat(undefined, { timeZone: tz });
    return true;
  } catch {
    return false;
  }
}

export function isFutureDateTime(isoStr, now = new Date()) {
  const d = dayjs(isoStr);
  return d.isValid() && d.isAfter(dayjs(now));
}
