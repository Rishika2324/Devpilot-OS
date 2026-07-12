import { Router } from 'express';
import authRoutes from './auth.routes.js';
import projectRoutes from './project.routes.js';
import bugRoutes from './bug.routes.js';
import noteRoutes from './note.routes.js';
import activityRoutes from './activity.routes.js';

/**
 * Central API router. Each module mounts its own sub-router here,
 * keeping route registration modular as the app grows.
 */
const router = Router();

router.get('/health', (_req, res) => {
  res.json({ success: true, message: 'DevPilot OS API is healthy', timestamp: new Date().toISOString() });
});

router.use('/auth', authRoutes);
router.use('/projects', projectRoutes);
router.use('/bugs', bugRoutes);
router.use('/notes', noteRoutes);
router.use('/activity', activityRoutes);

export default router;
