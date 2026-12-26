import { db } from '../libs/db.js';
import { AppError, asyncHandler } from '../utils/errorHandler.js';
import { formatWeeklyTemplate } from '../services/roadmapScheduler.js';

function formatProfile(row) {
  if (!row) return null;
  return {
    learnerType: row.learner_type,
    goalLevel: row.goal_level,
    studyStyle: row.study_style,
    preferredTimeSlot: row.preferred_time_slot,
    priorKnowledgeNote: row.prior_knowledge_note || ''
  };
}

export const onboardingController = {
  getOnboarding: asyncHandler(async (req, res) => {
    const user = await db.findOne('users', { id: req.userId });
    const profile = await db.findOne('onboarding_profiles', { user_id: req.userId });
    const schedule = await db.findOne('schedule_templates', { user_id: req.userId });

    res.status(200).json({
      onboardingCompleted: Boolean(user?.onboarding_completed),
      profile: formatProfile(profile),
      weeklyTemplate: formatWeeklyTemplate(schedule)
    });
  }),

  createOnboarding: asyncHandler(async (req, res) => {
    const user = await db.findOne('users', { id: req.userId });
    if (user?.onboarding_completed) {
      throw new AppError(409, 'Bạn đã hoàn tất khảo sát đầu vào. Hãy dùng PATCH /api/onboarding để chỉnh sửa.', null, 'ONBOARDING_ALREADY_COMPLETED');
    }

    const {
      learnerType,
      goalLevel,
      studyStyle,
      preferredTimeSlot,
      priorKnowledgeNote = '',
      defaultDailyMinutes,
      weeklyTemplate
    } = req.body;

    const profileRow = await db.upsert(
      'onboarding_profiles',
      {
        user_id: req.userId,
        learner_type: learnerType,
        goal_level: goalLevel,
        study_style: studyStyle,
        preferred_time_slot: preferredTimeSlot,
        prior_knowledge_note: priorKnowledgeNote
      },
      'user_id'
    );

    const studyDays = Object.values(weeklyTemplate).filter((m) => m > 0);
    const derivedDefault =
      defaultDailyMinutes ??
      (studyDays.length ? Math.round(studyDays.reduce((s, m) => s + m, 0) / studyDays.length) : 45);

    const scheduleRow = await db.upsert(
      'schedule_templates',
      {
        user_id: req.userId,
        default_daily_minutes: derivedDefault,
        mon: weeklyTemplate.mon,
        tue: weeklyTemplate.tue,
        wed: weeklyTemplate.wed,
        thu: weeklyTemplate.thu,
        fri: weeklyTemplate.fri,
        sat: weeklyTemplate.sat,
        sun: weeklyTemplate.sun
      },
      'user_id'
    );

    await db.updateOne('users', { id: req.userId }, { onboarding_completed: true });

    res.status(201).json({
      profile: formatProfile(profileRow),
      weeklyTemplate: formatWeeklyTemplate(scheduleRow),
      onboardingCompleted: true
    });
  }),

  patchOnboarding: asyncHandler(async (req, res) => {
    const existing = await db.findOne('onboarding_profiles', { user_id: req.userId });
    const nextData = {
      user_id: req.userId,
      learner_type: req.body.learnerType ?? existing?.learner_type ?? 'student_year_1',
      goal_level: req.body.goalLevel ?? existing?.goal_level ?? 'good',
      study_style: req.body.studyStyle ?? existing?.study_style ?? 'daily_even',
      preferred_time_slot: req.body.preferredTimeSlot ?? existing?.preferred_time_slot ?? 'evening',
      prior_knowledge_note: req.body.priorKnowledgeNote ?? existing?.prior_knowledge_note ?? ''
    };

    const saved = await db.upsert('onboarding_profiles', nextData, 'user_id');
    res.status(200).json({ profile: formatProfile(saved) });
  })
};
