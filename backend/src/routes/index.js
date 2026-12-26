import { Router } from 'express';
import authRoutes from './authRoutes.js';
import onboardingRoutes from './onboardingRoutes.js';
import userRoutes from './userRoutes.js';
import dashboardRoutes from './dashboardRoutes.js';
import scheduleRoutes from './scheduleRoutes.js';
import libraryRoutes from './libraryRoutes.js';
import courseRoutes from './courseRoutes.js';
import diagnosticRoutes from './diagnosticRoutes.js';
import roadmapRoutes from './roadmapRoutes.js';
import overdueRoutes from './overdueRoutes.js';
import quizRoutes from './quizRoutes.js';
import checkpointRoutes from './checkpointRoutes.js';
import internalRoutes from './internalRoutes.js';
import { db } from '../libs/db.js';
import { env } from '../config/env.js';
import { aiClient } from '../libs/aiClient.js';

const router = Router();

router.get('/health', (_req, res) => {
  res.status(200).json({
    status: 'ok',
    service: 'miulearn-backend',
    dbDriver: db.isSupabaseMode() ? 'supabase' : 'memory',
    aiServiceUrl: env.aiServiceUrl,
    aiMockFallback: env.aiMockFallback,
    timestamp: new Date().toISOString()
  });
});

router.get('/health/ai', async (_req, res) => {
  try {
    const aiHealth = await aiClient.healthCheck();
    res.status(200).json({
      connected: aiHealth?.mode !== 'mock_fallback',
      aiServiceUrl: env.aiServiceUrl,
      aiHealth
    });
  } catch (err) {
    res.status(502).json({
      connected: false,
      aiServiceUrl: env.aiServiceUrl,
      error: err.message
    });
  }
});

router.use('/auth', authRoutes);
router.use('/onboarding', onboardingRoutes);
router.use('/users', userRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/schedule', scheduleRoutes);
router.use('/library', libraryRoutes);
router.use('/courses', courseRoutes);
router.use('/diagnostic', diagnosticRoutes);
router.use('/roadmap', roadmapRoutes);
router.use('/overdue', overdueRoutes);
router.use('/quizzes', quizRoutes);
router.use('/checkpoints', checkpointRoutes);
router.use('/internal', internalRoutes);

export default router;
