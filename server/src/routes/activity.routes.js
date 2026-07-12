import { Router } from 'express';
import * as activityController from '../controllers/activity.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';

const router = Router();

router.use(authenticate);

router.get('/', activityController.listRecent);
router.get('/weekly', activityController.weeklyCounts);

export default router;
