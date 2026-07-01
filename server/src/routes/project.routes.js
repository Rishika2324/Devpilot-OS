import { Router } from 'express';
import * as projectController from '../controllers/project.controller.js';
import taskRoutes from './task.routes.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import {
  createProjectSchema,
  updateProjectSchema,
} from '../validations/project.validation.js';

const router = Router();

// All project routes require authentication.
router.use(authenticate);

router.get('/', projectController.listProjects);
router.post('/', validate(createProjectSchema), projectController.createProject);
router.get('/:projectId', projectController.getProject);
router.patch('/:projectId', validate(updateProjectSchema), projectController.updateProject);
router.delete('/:projectId', projectController.deleteProject);

// Nested Kanban task routes: /projects/:projectId/tasks/...
router.use('/:projectId/tasks', taskRoutes);

export default router;
