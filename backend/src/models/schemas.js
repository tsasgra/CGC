import { z } from 'zod';
import { isValidDateStr, isValidTimezone } from '../utils/dateUtils.js';

const dateStringSchema = z.string().refine(isValidDateStr, {
  message: 'Ngày phải đúng định dạng YYYY-MM-DD'
});

const minutesSchema = z.number().int().min(0).max(1440);

// ---------------------------------------------------------------------------
// 1. Auth Schemas
// ---------------------------------------------------------------------------
export const registerSchema = z.object({
  firstName: z.string().trim().min(1, 'Thiếu họ').max(100),
  lastName: z.string().trim().min(1, 'Thiếu tên').max(100),
  username: z
    .string()
    .trim()
    .min(3, 'Username tối thiểu 3 ký tự')
    .max(64)
    .regex(/^[a-zA-Z0-9._-]+$/, 'Username chỉ chứa chữ cái, số và . _ -'),
  email: z.string().trim().email('Email không hợp lệ').max(255),
  password: z.string().min(6, 'Mật khẩu tối thiểu 6 ký tự').max(128)
});

export const loginSchema = z.object({
  identifier: z.string().trim().min(1, 'Thiếu username hoặc email'),
  password: z.string().min(1, 'Thiếu mật khẩu')
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email('Email không hợp lệ')
});

export const resetPasswordSchema = z.object({
  token: z.string().trim().min(10, 'Token không hợp lệ'),
  newPassword: z.string().min(6, 'Mật khẩu mới tối thiểu 6 ký tự').max(128)
});

export const googleAuthSchema = z.object({
  idToken: z.string().trim().min(10, 'Thiếu idToken hợp lệ')
});

// ---------------------------------------------------------------------------
// 2. Onboarding Schemas
// ---------------------------------------------------------------------------
const weeklyTemplateObjSchema = z.object({
  mon: minutesSchema,
  tue: minutesSchema,
  wed: minutesSchema,
  thu: minutesSchema,
  fri: minutesSchema,
  sat: minutesSchema,
  sun: minutesSchema
});

export const onboardingCreateSchema = z.object({
  learnerType: z.string().trim().min(1).max(100),
  goalLevel: z.enum(['pass', 'good', 'excellent']),
  studyStyle: z.enum(['daily_even', 'weekend_heavy', 'short_sessions']),
  preferredTimeSlot: z.enum(['morning', 'afternoon', 'evening', 'late_night']),
  priorKnowledgeNote: z.string().max(2000).optional().default(''),
  defaultDailyMinutes: z.number().int().min(15).max(1440).optional(),
  weeklyTemplate: weeklyTemplateObjSchema
});

export const onboardingPatchSchema = z
  .object({
    learnerType: z.string().trim().min(1).max(100).optional(),
    goalLevel: z.enum(['pass', 'good', 'excellent']).optional(),
    studyStyle: z.enum(['daily_even', 'weekend_heavy', 'short_sessions']).optional(),
    preferredTimeSlot: z.enum(['morning', 'afternoon', 'evening', 'late_night']).optional(),
    priorKnowledgeNote: z.string().max(2000).optional()
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Cần ít nhất một trường để cập nhật'
  });

// ---------------------------------------------------------------------------
// 3. Users Schemas
// ---------------------------------------------------------------------------
export const updateProfileSchema = z
  .object({
    firstName: z.string().trim().min(1).max(100).optional(),
    lastName: z.string().trim().min(1).max(100).optional(),
    displayName: z.string().trim().min(1).max(200).optional(),
    school: z.string().trim().max(200).optional(),
    major: z.string().trim().max(200).optional()
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Cần ít nhất một thông tin để cập nhật'
  });

export const notificationSettingsSchema = z.object({
  dailyStudyReminder: z.boolean().optional(),
  overdueEndOfDayAlert: z.boolean().optional(),
  timezone: z
    .string()
    .refine(isValidTimezone, { message: 'Timezone IANA không hợp lệ (vd: Asia/Ho_Chi_Minh)' })
    .optional()
});

// ---------------------------------------------------------------------------
// 4. Schedule Schemas
// ---------------------------------------------------------------------------
export const updateWeeklyScheduleSchema = z
  .object({
    defaultDailyMinutes: z.number().int().min(0).max(1440).optional(),
    mon: minutesSchema.optional(),
    tue: minutesSchema.optional(),
    wed: minutesSchema.optional(),
    thu: minutesSchema.optional(),
    fri: minutesSchema.optional(),
    sat: minutesSchema.optional(),
    sun: minutesSchema.optional()
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Cần cung cấp ít nhất một ngày hoặc defaultDailyMinutes'
  });

export const upsertDailyOverrideSchema = z.object({
  availableMinutes: minutesSchema,
  note: z.string().max(300).optional().default('')
});

// ---------------------------------------------------------------------------
// 5. Courses & Syllabus JSON Schemas
// ---------------------------------------------------------------------------
export const createCourseSchema = z.object({
  mode: z.enum(['shared_only', 'shared_plus_private', 'private_only']).default('shared_only'),
  baseCourseId: z.string().uuid().optional(),
  title: z.string().trim().min(1, 'Thiếu tên môn học').max(255),
  examDateTime: z.string().trim().min(10, 'Thiếu ngày giờ thi'),
  dailyStudyMinutes: z.number().int().min(15).max(1440).optional().default(45)
});

export const patchCourseSchema = z
  .object({
    title: z.string().trim().min(1).max(255).optional(),
    examDateTime: z.string().trim().min(10).optional(),
    dailyStudyMinutes: z.number().int().min(15).max(1440).optional(),
    hiddenTopicIds: z.array(z.string().min(1)).optional()
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Cần ít nhất một trường để cá nhân hóa khóa học'
  });

export const buildSyllabusSchema = z.object({
  documentIds: z.array(z.string().uuid()).optional()
});

export const uploadedSyllabusJsonSchema = z.object({
  code: z.string().optional(),
  title: z.string().optional(),
  chapters: z
    .array(
      z.object({
        id: z.string().optional(),
        code: z.union([z.string(), z.number()]).optional(),
        title: z.string().min(1),
        order: z.number().int().positive().optional(),
        topics: z
          .array(
            z.object({
              id: z.string().optional(),
              code: z.union([z.string(), z.number()]).optional(),
              title: z.string().min(1),
              estimatedMinutes: z.number().int().min(5).max(480).optional().default(35),
              prerequisites: z.array(z.string()).optional().default([]),
              sourcePages: z.array(z.number().int().positive()).optional().default([]),
              isExamFocus: z.boolean().optional().default(false)
            })
          )
          .min(1)
      })
    )
    .min(1)
});

// ---------------------------------------------------------------------------
// 6. Diagnostic Schemas
// ---------------------------------------------------------------------------
export const suggestKnownSchema = z.object({
  priorKnowledgeNote: z.string().trim().min(1, 'Nội dung mô tả kiến thức không được rỗng').max(3000)
});

export const diagnosticStartSchema = z.object({
  knownTopicIds: z.array(z.string().min(1)).default([]),
  knownChapterIds: z.array(z.string().min(1)).optional().default([])
});

export const diagnosticSubmitSchema = z.object({
  diagnosticId: z.string().uuid(),
  answers: z.array(
    z.object({
      questionId: z.string().min(1),
      answer: z.union([z.string(), z.number(), z.boolean(), z.null()])
    })
  )
});

// ---------------------------------------------------------------------------
// 7. Roadmap Schemas
// ---------------------------------------------------------------------------
export const generateRoadmapSchema = z.object({
  assessmentMode: z.enum(['self_assess', 'diagnostic']).optional().default('self_assess'),
  knownChapterIds: z.array(z.string().min(1)).optional().default([]),
  knownTopicIds: z.array(z.string().min(1)).optional().default([]),
  dailyStudyMinutes: z.number().int().min(15).max(1440).optional(),
  strategy: z.enum(['normal', 'cram_exam_focus']).optional().default('normal'),
  skipTopicIds: z.array(z.string().min(1)).optional().default([])
});

export const topicAskSchema = z.object({
  question: z.string().trim().min(1, 'Câu hỏi không được rỗng').max(1500),
  chatHistory: z
    .array(
      z.object({
        role: z.enum(['user', 'assistant']),
        content: z.string().max(3000)
      })
    )
    .max(20)
    .optional()
    .default([])
});

// ---------------------------------------------------------------------------
// 8. Overdue Schemas
// ---------------------------------------------------------------------------
export const rescheduleDaySchema = z.object({
  topicIds: z.array(z.string().uuid()).min(1, 'Cần chọn ít nhất 1 chủ đề'),
  quickAction: z.enum(['shift_tomorrow']).optional(),
  targetDate: dateStringSchema.optional(),
  mode: z.enum(['merge', 'cascade']).default('merge'),
  forceOverload: z.boolean().optional().default(false)
});

export const rescheduleWeekSchema = z.object({
  topicIds: z.array(z.string().uuid()).min(1, 'Cần chọn ít nhất 1 chủ đề'),
  targetWeekStart: dateStringSchema
});

export const skipOverdueSchema = z.object({
  topicIds: z.array(z.string().uuid()).min(1, 'Cần chọn ít nhất 1 chủ đề'),
  confirmPrerequisiteRisk: z.boolean().optional().default(false)
});

// ---------------------------------------------------------------------------
// 9. Quizzes & Checkpoints Schemas
// ---------------------------------------------------------------------------
export const startQuizSchema = z.object({
  retake: z.boolean().optional().default(false),
  questionCount: z.number().int().min(3).max(15).optional().default(10)
});

const answerEntrySchema = z.object({
  questionId: z.string().min(1),
  answer: z.union([z.string(), z.number(), z.boolean(), z.null()])
});

export const saveQuizDraftSchema = z.object({
  answers: z.array(answerEntrySchema)
});

export const submitQuizSchema = z.object({
  answers: z.array(answerEntrySchema).min(1, 'Cần gửi danh sách câu trả lời')
});

export const startCheckpointSchema = z.object({
  includeSkipped: z.boolean().optional().default(false)
});

export const submitCheckpointSchema = z.object({
  answers: z.array(answerEntrySchema).default([]),
  autoSubmittedByTimer: z.boolean().optional().default(false)
});

export const revisionRoadmapSchema = z.object({
  includeSkippedWeakTopics: z.boolean().optional().default(false),
  selectedTopicIds: z.array(z.string().uuid()).optional()
});

// ---------------------------------------------------------------------------
// 10. Internal Webhook & Cron Schemas
// ---------------------------------------------------------------------------
export const aiCallbackSchema = z.object({
  jobId: z.string().uuid(),
  jobType: z.enum(['doc_ingest', 'syllabus_merge', 'syllabus_build']),
  status: z.enum(['completed', 'failed']),
  payload: z.record(z.any()).nullable().optional(),
  error: z.string().nullable().optional()
});

export const cronStudyRemindersSchema = z.object({
  timeSlot: z.enum(['morning', 'afternoon', 'evening', 'late_night'])
});
