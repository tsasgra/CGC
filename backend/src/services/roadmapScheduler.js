import { db } from '../libs/db.js';
import {
  addDays,
  diffDays,
  enumerateDates,
  getDayLabelVi,
  getWeekdayKey,
  getWeekStartMonday,
  toDateStr,
  todayStr
} from '../utils/dateUtils.js';

export const DEFAULT_WEEKLY_TEMPLATE = {
  default_daily_minutes: 45,
  mon: 45,
  tue: 45,
  wed: 45,
  thu: 45,
  fri: 45,
  sat: 60,
  sun: 60
};

export const ACTIVE_TOPIC_STATUSES = ['pending', 'in_progress', 'needs_review'];

export function formatWeeklyTemplate(row) {
  const src = row || DEFAULT_WEEKLY_TEMPLATE;
  return {
    mon: Number(src.mon ?? 45),
    tue: Number(src.tue ?? 45),
    wed: Number(src.wed ?? 45),
    thu: Number(src.thu ?? 45),
    fri: Number(src.fri ?? 45),
    sat: Number(src.sat ?? 60),
    sun: Number(src.sun ?? 60)
  };
}

export async function getUserScheduleData(userId) {
  const templateRow = await db.findOne('schedule_templates', { user_id: userId });
  const overrides = await db.findMany('schedule_overrides', { user_id: userId }, { orderBy: 'override_date', ascending: true });
  const overridesMap = new Map();
  for (const ov of overrides) {
    overridesMap.set(toDateStr(ov.override_date), ov);
  }
  return {
    templateRow,
    defaultDailyMinutes: Number(templateRow?.default_daily_minutes ?? 45),
    weeklyTemplate: formatWeeklyTemplate(templateRow),
    dailyOverrides: overrides,
    overridesMap
  };
}

/**
 * Computes effective study capacity (minutes) for a specific YYYY-MM-DD date.
 */
export function getEffectiveDayCapacity(dateStr, weeklyTemplate, overridesMap, courseDailyMinutes = null, hasCustomTemplate = true) {
  const override = overridesMap?.get(dateStr);
  if (override !== undefined && override !== null) {
    return Number(override.available_minutes);
  }
  const dayKey = getWeekdayKey(dateStr);
  const templateMinutes = Number(weeklyTemplate?.[dayKey] ?? 45);
  if (courseDailyMinutes !== null && courseDailyMinutes !== undefined && !hasCustomTemplate) {
    return templateMinutes === 0 ? 0 : Number(courseDailyMinutes);
  }
  return templateMinutes;
}

/**
 * Topological sort of active topics respecting prerequisites and chapter/topic order.
 * In `cram_exam_focus` strategy, exam-focus topics (and their transitive prerequisites) are prioritized.
 */
export function topologicalSortTopics(activeTopics, strategy = 'normal') {
  const keyToTopic = new Map();
  const idToKey = new Map();

  for (const t of activeTopics) {
    keyToTopic.set(t.syllabus_topic_key, t);
    idToKey.set(t.id, t.syllabus_topic_key);
    idToKey.set(t.syllabus_topic_key, t.syllabus_topic_key);
    if (t.topic_code) idToKey.set(t.topic_code, t.syllabus_topic_key);
  }

  // Mark transitive prerequisites of exam-focus topics so cram mode keeps them prior
  const cramPriority = new Set();
  if (strategy === 'cram_exam_focus') {
    const visit = (key) => {
      if (!key || cramPriority.has(key)) return;
      cramPriority.add(key);
      const t = keyToTopic.get(key);
      if (!t) return;
      for (const p of t.prerequisites || []) {
        const resolved = idToKey.get(p);
        if (resolved) visit(resolved);
      }
    };
    for (const t of activeTopics) {
      if (t.is_exam_focus) visit(t.syllabus_topic_key);
    }
  }

  const inDegree = new Map();
  const adj = new Map();
  for (const t of activeTopics) {
    inDegree.set(t.syllabus_topic_key, 0);
    adj.set(t.syllabus_topic_key, []);
  }

  for (const t of activeTopics) {
    const seenPrereqs = new Set();
    for (const rawPrereq of t.prerequisites || []) {
      const prereqKey = idToKey.get(rawPrereq);
      if (prereqKey && prereqKey !== t.syllabus_topic_key && keyToTopic.has(prereqKey) && !seenPrereqs.has(prereqKey)) {
        seenPrereqs.add(prereqKey);
        adj.get(prereqKey).push(t.syllabus_topic_key);
        inDegree.set(t.syllabus_topic_key, inDegree.get(t.syllabus_topic_key) + 1);
      }
    }
  }

  const compareTopics = (a, b) => {
    if (strategy === 'cram_exam_focus') {
      const pa = cramPriority.has(a.syllabus_topic_key) ? 0 : 1;
      const pb = cramPriority.has(b.syllabus_topic_key) ? 0 : 1;
      if (pa !== pb) return pa - pb;
    }
    // Needs review topics get slight priority within same topological layer
    const ra = a.status === 'needs_review' ? 0 : 1;
    const rb = b.status === 'needs_review' ? 0 : 1;
    if (ra !== rb && a.chapter_order === b.chapter_order) return ra - rb;
    return (a.order_index || 0) - (b.order_index || 0);
  };

  const ready = activeTopics
    .filter((t) => inDegree.get(t.syllabus_topic_key) === 0)
    .sort(compareTopics);

  const ordered = [];
  const visited = new Set();

  while (ready.length > 0) {
    const current = ready.shift();
    if (visited.has(current.syllabus_topic_key)) continue;
    visited.add(current.syllabus_topic_key);
    ordered.push(current);

    for (const nextKey of adj.get(current.syllabus_topic_key) || []) {
      const deg = inDegree.get(nextKey) - 1;
      inDegree.set(nextKey, deg);
      if (deg === 0) {
        ready.push(keyToTopic.get(nextKey));
        ready.sort(compareTopics);
      }
    }
  }

  // Fallback for any cycle in user-uploaded JSON syllabus
  if (ordered.length < activeTopics.length) {
    const remaining = activeTopics
      .filter((t) => !visited.has(t.syllabus_topic_key))
      .sort(compareTopics);
    ordered.push(...remaining);
  }

  return ordered;
}

/**
 * Deterministic Roadmap Scheduler.
 *
 * Preserves `completed`, `skipped`, and `is_hidden` topics;
 * allocates `scheduled_date` for `pending`, `in_progress`, `needs_review` topics
 * between `startDate` and `examDate - 1 day` while honoring prerequisites and day capacities.
 */
export function computeDeterministicSchedule({
  topics,
  weeklyTemplate,
  overridesMap,
  examDateTime,
  startDate = todayStr(),
  strategy = 'normal',
  courseDailyMinutes = null,
  hasCustomTemplate = true
}) {
  const examDate = toDateStr(examDateTime);
  const lastStudyDate = diffDays(startDate, examDate) > 0 ? addDays(examDate, -1) : startDate;

  const activeTopics = topics.filter(
    (t) => !t.is_hidden && ACTIVE_TOPIC_STATUSES.includes(t.status)
  );
  const ordered = topologicalSortTopics(activeTopics, strategy);

  const dates = diffDays(startDate, lastStudyDate) >= 0
    ? enumerateDates(startDate, lastStudyDate)
    : [startDate];

  const daySlots = dates.map((date) => {
    const cap = getEffectiveDayCapacity(date, weeklyTemplate, overridesMap, courseDailyMinutes, hasCustomTemplate);
    return {
      date,
      capacity: cap,
      used: 0
    };
  });

  const availableMinutes = daySlots.reduce((sum, d) => sum + d.capacity, 0);
  const requiredMinutes = ordered.reduce((sum, t) => sum + Number(t.estimated_minutes || 30), 0);

  const scheduledDateByKey = new Map();
  // Already completed topics satisfy prerequisites on/before startDate
  for (const t of topics) {
    if (t.status === 'completed') {
      scheduledDateByKey.set(t.syllabus_topic_key, t.scheduled_date || startDate);
      scheduledDateByKey.set(t.id, t.scheduled_date || startDate);
    }
  }

  const keyLookup = new Map();
  for (const t of topics) {
    keyLookup.set(t.id, t.syllabus_topic_key);
    keyLookup.set(t.syllabus_topic_key, t.syllabus_topic_key);
    if (t.topic_code) keyLookup.set(t.topic_code, t.syllabus_topic_key);
  }

  const studyDayIndices = daySlots
    .map((slot, idx) => (slot.capacity > 0 ? idx : -1))
    .filter((idx) => idx >= 0);

  const assignments = new Map(); // topic.id -> scheduled_date

  for (const topic of ordered) {
    const duration = Number(topic.estimated_minutes || 30);

    // Find minimum date required by prerequisites
    let minDate = startDate;
    for (const rawPrereq of topic.prerequisites || []) {
      const pKey = keyLookup.get(rawPrereq);
      const pDate = pKey ? scheduledDateByKey.get(pKey) : null;
      if (pDate && pDate > minDate) {
        minDate = pDate;
      }
    }

    let chosenSlotIdx = -1;

    // Pass 1: earliest study day >= minDate that fits remaining capacity cleanly
    for (const idx of studyDayIndices) {
      const slot = daySlots[idx];
      if (slot.date < minDate) continue;
      if (slot.capacity - slot.used >= duration) {
        chosenSlotIdx = idx;
        break;
      }
      // If a single topic is longer than an entire day's budget, allow placing it on an empty study day
      if (slot.used === 0 && duration > slot.capacity) {
        chosenSlotIdx = idx;
        break;
      }
    }

    // Pass 2 (shortfall overflow): pick least-loaded study day >= minDate (or last available day before exam)
    if (chosenSlotIdx === -1) {
      const eligible = studyDayIndices.filter((idx) => daySlots[idx].date >= minDate);
      if (eligible.length > 0) {
        chosenSlotIdx = eligible.reduce((best, idx) =>
          daySlots[idx].used / Math.max(1, daySlots[idx].capacity) <
          daySlots[best].used / Math.max(1, daySlots[best].capacity)
            ? idx
            : best
        );
      } else if (studyDayIndices.length > 0) {
        chosenSlotIdx = studyDayIndices[studyDayIndices.length - 1];
      } else {
        chosenSlotIdx = daySlots.length - 1;
      }
    }

    const chosenSlot = daySlots[chosenSlotIdx];
    chosenSlot.used += duration;
    assignments.set(topic.id, chosenSlot.date);
    scheduledDateByKey.set(topic.syllabus_topic_key, chosenSlot.date);
    scheduledDateByKey.set(topic.id, chosenSlot.date);
  }

  const shortfallMinutes = Math.max(0, requiredMinutes - availableMinutes);
  const isSufficient = shortfallMinutes === 0;

  return {
    assignments,
    capacityCheck: {
      isSufficient,
      requiredMinutes,
      availableMinutes,
      shortfallMinutes,
      suggestions: isSufficient ? [] : ['increase_time', 'cram_mode', 'skip_topics']
    }
  };
}

/**
 * Syncs `overdue` flag on all topics of a course against `refDate`.
 * Rule: overdue = true iff scheduled_date < refDate AND status IN (pending, in_progress, needs_review) AND !is_hidden.
 */
export async function syncOverdueFlagsForCourse(courseId, refDate = todayStr()) {
  const topics = await db.findMany('roadmap_topics', { course_id: courseId }, { orderBy: 'order_index', ascending: true });
  const updatedTopics = [];

  for (const topic of topics) {
    const sched = toDateStr(topic.scheduled_date);
    const shouldBeOverdue =
      !topic.is_hidden &&
      ACTIVE_TOPIC_STATUSES.includes(topic.status) &&
      Boolean(sched) &&
      sched < refDate;

    if (Boolean(topic.overdue) !== shouldBeOverdue) {
      const updated = await db.updateOne('roadmap_topics', { id: topic.id }, { overdue: shouldBeOverdue });
      updatedTopics.push(updated || { ...topic, overdue: shouldBeOverdue });
    } else {
      updatedTopics.push(topic);
    }
  }
  return updatedTopics;
}

/**
 * Re-runs deterministic scheduling for a single course and persists updated `scheduled_date` + `overdue`.
 */
export async function recalculateCourseSchedule(course, userId, options = {}) {
  const refDate = options.startDate || todayStr();
  const scheduleData = await getUserScheduleData(userId);
  const topics = await db.findMany('roadmap_topics', { course_id: course.id }, { orderBy: 'order_index', ascending: true });

  if (!topics.length) {
    return {
      updatedTopicsCount: 0,
      capacityCheck: {
        isSufficient: true,
        requiredMinutes: 0,
        availableMinutes: 0,
        shortfallMinutes: 0,
        suggestions: []
      }
    };
  }

  const { assignments, capacityCheck } = computeDeterministicSchedule({
    topics,
    weeklyTemplate: scheduleData.weeklyTemplate,
    overridesMap: scheduleData.overridesMap,
    examDateTime: course.exam_datetime,
    startDate: refDate,
    strategy: options.strategy || course.strategy || 'normal',
    courseDailyMinutes: course.daily_study_minutes,
    hasCustomTemplate: options.preferCourseDailyMinutes ? false : Boolean(scheduleData.templateRow)
  });

  let updatedTopicsCount = 0;
  for (const topic of topics) {
    if (!assignments.has(topic.id)) continue;
    const newDate = assignments.get(topic.id);
    const oldDate = toDateStr(topic.scheduled_date);
    const shouldBeOverdue = newDate < refDate && ACTIVE_TOPIC_STATUSES.includes(topic.status);

    if (oldDate !== newDate || Boolean(topic.overdue) !== shouldBeOverdue) {
      await db.updateOne(
        'roadmap_topics',
        { id: topic.id },
        { scheduled_date: newDate, overdue: shouldBeOverdue }
      );
      updatedTopicsCount += 1;
    }
  }

  return { updatedTopicsCount, capacityCheck };
}

/**
 * Recalculates all active courses belonging to a user (triggered when Weekly Template or Daily Override changes).
 */
export async function recalculateUserActiveCourses(userId, refDate = todayStr()) {
  const courses = await db.findMany('courses', { user_id: userId, status: 'active' });
  const recalculatedCourses = [];

  for (const course of courses) {
    const { updatedTopicsCount, capacityCheck } = await recalculateCourseSchedule(course, userId, {
      startDate: refDate
    });
    const entry = {
      courseId: course.id,
      title: course.title,
      updatedTopicsCount
    };
    if (!capacityCheck.isSufficient) {
      entry.capacityWarning = {
        shortfallMinutes: capacityCheck.shortfallMinutes,
        suggestions: capacityCheck.suggestions
      };
    }
    recalculatedCourses.push(entry);
  }

  return recalculatedCourses;
}

/**
 * Finds the earliest available study day >= `fromDate` before examDate for auto-rescheduling a review topic.
 */
export async function findEarliestReviewSlot({ course, userId, topic, fromDate = addDays(todayStr(), 1) }) {
  const scheduleData = await getUserScheduleData(userId);
  const topics = await db.findMany('roadmap_topics', { course_id: course.id });
  const examDate = toDateStr(course.exam_datetime);
  const lastDate = diffDays(fromDate, examDate) > 0 ? addDays(examDate, -1) : todayStr();

  const dates = diffDays(fromDate, lastDate) >= 0 ? enumerateDates(fromDate, lastDate) : [todayStr()];
  const loadByDate = new Map();
  for (const t of topics) {
    if (t.id === topic.id || t.is_hidden || !ACTIVE_TOPIC_STATUSES.includes(t.status)) continue;
    const d = toDateStr(t.scheduled_date);
    if (d) loadByDate.set(d, (loadByDate.get(d) || 0) + Number(t.estimated_minutes || 30));
  }

  const duration = Number(topic.estimated_minutes || 30);
  let chosenDate = dates[dates.length - 1];
  let fitsCleanly = false;

  for (const d of dates) {
    const cap = getEffectiveDayCapacity(
      d,
      scheduleData.weeklyTemplate,
      scheduleData.overridesMap,
      course.daily_study_minutes,
      Boolean(scheduleData.templateRow)
    );
    const used = loadByDate.get(d) || 0;
    if (cap > 0 && cap - used >= duration) {
      chosenDate = d;
      fitsCleanly = true;
      break;
    }
  }

  if (!fitsCleanly) {
    // Pick earliest study day with cap > 0
    const nonRest = dates.find((d) =>
      getEffectiveDayCapacity(
        d,
        scheduleData.weeklyTemplate,
        scheduleData.overridesMap,
        course.daily_study_minutes,
        Boolean(scheduleData.templateRow)
      ) > 0
    );
    if (nonRest) chosenDate = nonRest;
  }

  const result = { scheduledDate: chosenDate };
  if (!fitsCleanly) {
    result.capacityWarning = {
      shortfallMinutes: duration,
      suggestions: ['increase_time', 'cram_mode', 'skip_topics']
    };
  }
  return result;
}

/**
 * Builds the 7-day `weekStrip` (`T2 -> CN`) for Screen 03 & Dashboard.
 */
export function buildWeekStrip({ topics, weeklyTemplate, overridesMap, refDate = todayStr(), weekStart = null, courseDailyMinutes = null, hasCustomTemplate = true }) {
  const monday = weekStart || getWeekStartMonday(refDate);
  const weekDates = enumerateDates(monday, addDays(monday, 6));

  return weekDates.map((date) => {
    const dayTopics = topics.filter((t) => !t.is_hidden && toDateStr(t.scheduled_date) === date);
    const availableMins = getEffectiveDayCapacity(date, weeklyTemplate, overridesMap, courseDailyMinutes, hasCustomTemplate);
    const scheduledMinutes = dayTopics.reduce((sum, t) => sum + Number(t.estimated_minutes || 0), 0);

    const hasOverdue = dayTopics.some((t) => Boolean(t.overdue));
    const hasCompleted = dayTopics.some((t) => t.status === 'completed');
    const hasOpen = dayTopics.some((t) => ACTIVE_TOPIC_STATUSES.includes(t.status));

    let status = 'scheduled';
    if (hasOverdue) {
      status = 'overdue';
    } else if (dayTopics.length > 0 && !hasOpen && hasCompleted) {
      status = 'completed';
    } else if (availableMins === 0 && dayTopics.length === 0) {
      status = 'rest';
    } else if (date < refDate && !hasOpen && hasCompleted) {
      status = 'completed';
    } else if (hasOpen) {
      status = 'scheduled';
    } else if (availableMins === 0) {
      status = 'rest';
    } else {
      status = date < refDate ? 'completed' : 'scheduled';
    }

    return {
      date,
      dayLabel: getDayLabelVi(date),
      status,
      scheduledMinutes
    };
  });
}
