import { db } from '../libs/db.js';
import { env } from '../config/env.js';
import { AppError } from '../utils/errorHandler.js';
import {
  addDays,
  diffDays,
  enumerateDates,
  getWeekStartMonday,
  toDateStr,
  todayStr
} from '../utils/dateUtils.js';
import {
  ACTIVE_TOPIC_STATUSES,
  computeDeterministicSchedule,
  getEffectiveDayCapacity,
  getUserScheduleData,
  syncOverdueFlagsForCourse
} from './roadmapScheduler.js';

function getDependentTopics(topic, allTopics) {
  const keys = new Set([topic.id, topic.syllabus_topic_key, topic.topic_code].filter(Boolean));
  return allTopics
    .filter(
      (other) =>
        other.id !== topic.id &&
        !other.is_hidden &&
        other.status !== 'completed' &&
        other.status !== 'skipped' &&
        (other.prerequisites || []).some((p) => keys.has(p))
    )
    .map((t) => ({
      topicId: t.id,
      topicCode: t.topic_code,
      title: t.title
    }));
}

export const overdueService = {
  async listOverdue(userId, { courseId } = {}) {
    const courses = courseId
      ? await db.findMany('courses', { id: courseId, user_id: userId })
      : await db.findMany('courses', { user_id: userId });

    const today = todayStr();
    const items = [];

    for (const course of courses) {
      const topics = await syncOverdueFlagsForCourse(course.id, today);
      const overdueList = topics.filter((t) => Boolean(t.overdue));

      for (const topic of overdueList) {
        const dependentTopics = getDependentTopics(topic, topics);
        const sched = toDateStr(topic.scheduled_date);
        const rescheduleCount = Number(topic.reschedule_count || 0);
        items.push({
          courseId: course.id,
          courseTitle: course.title,
          topicId: topic.id,
          topicCode: topic.topic_code,
          topicTitle: topic.title,
          chapterTitle: topic.chapter_title,
          scheduledDate: sched,
          daysOverdue: sched ? Math.max(1, diffDays(sched, today)) : 1,
          estimatedMinutes: Number(topic.estimated_minutes || 30),
          status: topic.status,
          isPrerequisite: dependentTopics.length > 0,
          dependentTopics,
          rescheduleCount,
          showProcrastinationNudge: rescheduleCount >= env.procrastinationNudgeThreshold
        });
      }
    }

    return {
      totalCount: items.length,
      items
    };
  },

  async rescheduleDay(course, userId, { topicIds, quickAction, targetDate, mode = 'merge', forceOverload = false }) {
    const today = todayStr();
    const examDate = toDateStr(course.exam_datetime);
    const resolvedTarget = quickAction === 'shift_tomorrow' ? addDays(today, 1) : targetDate;

    if (!resolvedTarget) {
      throw new AppError(400, 'Cần cung cấp targetDate hoặc quickAction = shift_tomorrow');
    }
    if (resolvedTarget < today) {
      throw new AppError(400, 'Ngày mục tiêu không được ở trong quá khứ');
    }
    if (resolvedTarget >= examDate) {
      throw new AppError(400, 'Ngày mục tiêu phải nằm trước ngày thi');
    }

    const allTopics = await db.findMany('roadmap_topics', { course_id: course.id }, { orderBy: 'order_index', ascending: true });
    const targetSet = new Set(topicIds);
    const selectedTopics = allTopics.filter((t) => targetSet.has(t.id));

    if (selectedTopics.length !== topicIds.length) {
      throw new AppError(400, 'Danh sách topicIds chứa chủ đề không thuộc khóa học này');
    }

    const scheduleData = await getUserScheduleData(userId);
    const availableMinutes = getEffectiveDayCapacity(
      resolvedTarget,
      scheduleData.weeklyTemplate,
      scheduleData.overridesMap,
      course.daily_study_minutes,
      Boolean(scheduleData.templateRow)
    );

    const movedMinutes = selectedTopics.reduce((sum, t) => sum + Number(t.estimated_minutes || 30), 0);

    if (mode === 'merge') {
      const existingSameDayMinutes = allTopics
        .filter(
          (t) =>
            !targetSet.has(t.id) &&
            !t.is_hidden &&
            ACTIVE_TOPIC_STATUSES.includes(t.status) &&
            toDateStr(t.scheduled_date) === resolvedTarget
        )
        .reduce((sum, t) => sum + Number(t.estimated_minutes || 30), 0);

      const plannedMinutes = existingSameDayMinutes + movedMinutes;
      const dayLoadInfo = {
        targetDate: resolvedTarget,
        plannedMinutes,
        availableMinutes
      };

      // Check deadline safety for remaining uncompleted topics
      const { capacityCheck } = computeDeterministicSchedule({
        topics: allTopics,
        weeklyTemplate: scheduleData.weeklyTemplate,
        overridesMap: scheduleData.overridesMap,
        examDateTime: course.exam_datetime,
        startDate: today,
        strategy: course.strategy || 'normal',
        courseDailyMinutes: course.daily_study_minutes,
        hasCustomTemplate: Boolean(scheduleData.templateRow)
      });

      const examDeadlineCheck = {
        isSafe: capacityCheck.isSufficient,
        ...(capacityCheck.isSufficient ? {} : { shortfallMinutes: capacityCheck.shortfallMinutes })
      };

      if (plannedMinutes > availableMinutes && !forceOverload) {
        throw new AppError(
          409,
          `Gộp vào ngày ${resolvedTarget} sẽ vượt quỹ thời gian rảnh (${plannedMinutes}/${availableMinutes} phút). Xác nhận forceOverload để tiếp tục.`,
          {
            requiresOverloadConfirm: true,
            dayLoadInfo,
            examDeadlineCheck
          },
          'DAY_OVERLOAD_CONFIRM_REQUIRED'
        );
      }

      const updatedTopics = [];
      const nudges = [];
      for (const topic of selectedTopics) {
        const nextCount = Number(topic.reschedule_count || 0) + 1;
        const updated = await db.updateOne(
          'roadmap_topics',
          { id: topic.id },
          {
            scheduled_date: resolvedTarget,
            overdue: false,
            reschedule_count: nextCount
          }
        );
        updatedTopics.push({
          id: updated.id,
          topicCode: updated.topic_code,
          title: updated.title,
          scheduledDate: toDateStr(updated.scheduled_date),
          overdue: false,
          rescheduleCount: nextCount
        });
        if (nextCount >= env.procrastinationNudgeThreshold) {
          nudges.push({ topicId: updated.id, rescheduleCount: nextCount });
        }
      }

      return {
        updatedTopics,
        dayLoadInfo,
        examDeadlineCheck,
        ...(nudges.length ? { nudges } : {})
      };
    }

    // Mode: 'cascade' — pin selected topics onto resolvedTarget (honoring the user's explicit date choice
    // even if resolvedTarget is a rest day in their weekly template), then reflow all remaining topics after it.
    const cascadeIdSet = new Set(targetSet);
    let expanded = true;
    while (expanded) {
      expanded = false;
      for (const topic of allTopics) {
        if (!cascadeIdSet.has(topic.id)) continue;
        for (const dep of getDependentTopics(topic, allTopics)) {
          if (!cascadeIdSet.has(dep.topicId)) {
            cascadeIdSet.add(dep.topicId);
            expanded = true;
          }
        }
      }
    }

    const minSelectedOrder = Math.min(...selectedTopics.map((t) => Number(t.order_index || 0)));

    const toCascade = allTopics.filter(
      (t) =>
        !t.is_hidden &&
        ACTIVE_TOPIC_STATUSES.includes(t.status) &&
        (cascadeIdSet.has(t.id) ||
          Number(t.order_index || 0) >= minSelectedOrder ||
          (toDateStr(t.scheduled_date) && toDateStr(t.scheduled_date) >= resolvedTarget))
    );

    const remainingToCascade = toCascade.filter((t) => !targetSet.has(t.id));

    // Pin selected topics directly to resolvedTarget; compute remaining capacity on resolvedTarget for followers
    const remainingTargetCap = Math.max(0, availableMinutes - movedMinutes);
    const effectiveOverrides = new Map(scheduleData.overridesMap);
    const followerStartDate =
      remainingTargetCap > 0 || diffDays(resolvedTarget, examDate) <= 1
        ? resolvedTarget
        : addDays(resolvedTarget, 1);

    if (followerStartDate === resolvedTarget) {
      effectiveOverrides.set(resolvedTarget, { available_minutes: remainingTargetCap });
    }

    // Build synthetic completed-like anchors so prerequisites satisfied by selectedTopics allow followers on >= resolvedTarget
    const anchoredTopics = [
      ...selectedTopics.map((t) => ({ ...t, status: 'completed', scheduled_date: resolvedTarget })),
      ...remainingToCascade
    ];

    const { assignments: followerAssignments, capacityCheck } = computeDeterministicSchedule({
      topics: anchoredTopics,
      weeklyTemplate: scheduleData.weeklyTemplate,
      overridesMap: effectiveOverrides,
      examDateTime: course.exam_datetime,
      startDate: followerStartDate,
      strategy: course.strategy || 'normal',
      courseDailyMinutes: course.daily_study_minutes,
      hasCustomTemplate: Boolean(scheduleData.templateRow)
    });

    const updatedTopics = [];
    const nudges = [];

    for (const topic of toCascade) {
      const isMoved = targetSet.has(topic.id);
      const assignedDate = isMoved
        ? resolvedTarget
        : followerAssignments.get(topic.id) || followerStartDate;
      const nextCount = isMoved ? Number(topic.reschedule_count || 0) + 1 : Number(topic.reschedule_count || 0);

      const updated = await db.updateOne(
        'roadmap_topics',
        { id: topic.id },
        {
          scheduled_date: assignedDate,
          overdue: assignedDate < today,
          reschedule_count: nextCount
        }
      );
      updatedTopics.push({
        id: updated.id,
        topicCode: updated.topic_code,
        title: updated.title,
        scheduledDate: toDateStr(updated.scheduled_date),
        overdue: Boolean(updated.overdue),
        rescheduleCount: nextCount
      });
      if (isMoved && nextCount >= env.procrastinationNudgeThreshold) {
        nudges.push({ topicId: updated.id, rescheduleCount: nextCount });
      }
    }

    return {
      updatedTopics,
      dayLoadInfo: {
        targetDate: resolvedTarget,
        plannedMinutes: movedMinutes,
        availableMinutes
      },
      examDeadlineCheck: {
        isSafe: capacityCheck.isSufficient,
        ...(capacityCheck.isSufficient ? {} : { shortfallMinutes: capacityCheck.shortfallMinutes })
      },
      ...(nudges.length ? { nudges } : {})
    };
  },

  async rescheduleWeek(course, userId, { topicIds, targetWeekStart }) {
    const today = todayStr();
    const currentWeekMonday = getWeekStartMonday(today);
    const examDate = toDateStr(course.exam_datetime);
    const examWeekMonday = getWeekStartMonday(examDate);
    const normalizedTargetMonday = getWeekStartMonday(targetWeekStart);

    if (normalizedTargetMonday < currentWeekMonday) {
      throw new AppError(400, 'Không thể đẩy bài sang tuần trong quá khứ');
    }
    if (normalizedTargetMonday >= examWeekMonday && diffDays(normalizedTargetMonday, examDate) <= 0) {
      throw new AppError(400, 'Tuần mục tiêu phải nằm trước tuần thi');
    }
    if (normalizedTargetMonday >= examWeekMonday) {
      throw new AppError(400, 'Tuần mục tiêu phải nằm trước tuần thi');
    }

    const allTopics = await db.findMany('roadmap_topics', { course_id: course.id }, { orderBy: 'order_index', ascending: true });
    const targetSet = new Set(topicIds);
    const selectedTopics = allTopics.filter((t) => targetSet.has(t.id));
    if (selectedTopics.length !== topicIds.length) {
      throw new AppError(400, 'Danh sách topicIds chứa chủ đề không thuộc khóa học này');
    }

    const scheduleData = await getUserScheduleData(userId);
    const weekDates = enumerateDates(normalizedTargetMonday, addDays(normalizedTargetMonday, 6))
      .filter((d) => d >= today && d < examDate);

    const slots = weekDates
      .map((date) => {
        const cap = getEffectiveDayCapacity(
          date,
          scheduleData.weeklyTemplate,
          scheduleData.overridesMap,
          course.daily_study_minutes,
          Boolean(scheduleData.templateRow)
        );
        const existingUsed = allTopics
          .filter(
            (t) =>
              !targetSet.has(t.id) &&
              !t.is_hidden &&
              ACTIVE_TOPIC_STATUSES.includes(t.status) &&
              toDateStr(t.scheduled_date) === date
          )
          .reduce((sum, t) => sum + Number(t.estimated_minutes || 30), 0);
        return { date, capacity: cap, used: existingUsed };
      })
      .filter((s) => s.capacity > 0);

    if (slots.length === 0) {
      throw new AppError(400, 'Tuần mục tiêu không có ngày nào có thời gian rảnh > 0 phút');
    }

    let overflowMinutes = 0;
    const updatedTopics = [];
    const nudges = [];

    for (const topic of selectedTopics) {
      // Pick the day in that week with the largest remaining capacity (balances workload evenly)
      slots.sort((a, b) => (b.capacity - b.used) - (a.capacity - a.used) || a.date.localeCompare(b.date));
      const chosen = slots[0];
      const dur = Number(topic.estimated_minutes || 30);
      chosen.used += dur;
      if (chosen.used > chosen.capacity) {
        overflowMinutes += chosen.used - chosen.capacity;
      }

      const nextCount = Number(topic.reschedule_count || 0) + 1;
      const updated = await db.updateOne(
        'roadmap_topics',
        { id: topic.id },
        {
          scheduled_date: chosen.date,
          overdue: false,
          reschedule_count: nextCount
        }
      );

      updatedTopics.push({
        id: updated.id,
        topicCode: updated.topic_code,
        title: updated.title,
        scheduledDate: toDateStr(updated.scheduled_date),
        overdue: false,
        rescheduleCount: nextCount
      });

      if (nextCount >= env.procrastinationNudgeThreshold) {
        nudges.push({ topicId: updated.id, rescheduleCount: nextCount });
      }
    }

    return {
      updatedTopics,
      ...(overflowMinutes > 0
        ? {
            capacityWarning: {
              shortfallMinutes: overflowMinutes,
              suggestions: ['increase_time', 'cram_mode', 'skip_topics']
            }
          }
        : {}),
      ...(nudges.length ? { nudges } : {})
    };
  },

  async skipTopics(course, { topicIds, confirmPrerequisiteRisk = false }) {
    const allTopics = await db.findMany('roadmap_topics', { course_id: course.id }, { orderBy: 'order_index', ascending: true });
    const targetSet = new Set(topicIds);
    const selectedTopics = allTopics.filter((t) => targetSet.has(t.id));

    if (selectedTopics.length !== topicIds.length) {
      throw new AppError(400, 'Danh sách topicIds chứa chủ đề không thuộc khóa học này');
    }

    const impactedPrerequisites = [];
    for (const topic of selectedTopics) {
      const dependents = getDependentTopics(topic, allTopics).filter((d) => !targetSet.has(d.topicId));
      if (dependents.length > 0) {
        impactedPrerequisites.push({
          topicId: topic.id,
          title: topic.title,
          dependentTopics: dependents
        });
      }
    }

    if (impactedPrerequisites.length > 0 && !confirmPrerequisiteRisk) {
      throw new AppError(
        409,
        'Một số bài bạn chọn bỏ qua là kiến thức nền tảng của các bài sau. Vui lòng xác nhận confirmPrerequisiteRisk = true để tiếp tục.',
        {
          requiresPrerequisiteConfirm: true,
          impactedPrerequisites
        },
        'PREREQUISITE_RISK_CONFIRM_REQUIRED'
      );
    }

    for (const topic of selectedTopics) {
      await db.updateOne(
        'roadmap_topics',
        { id: topic.id },
        {
          status: 'skipped',
          overdue: false
        }
      );
    }

    return {
      skippedTopicIds: selectedTopics.map((t) => t.id)
    };
  }
};
