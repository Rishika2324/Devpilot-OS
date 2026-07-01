import { Router } from 'express';
import * as taskController from '../controllers/task.controller.js';
import { validate } from '../middlewares/validate.middleware.js';
import {
  createTaskSchema,
  updateTaskSchema,
  moveTaskSchema,
} from '../validations/task.validation.js';

// mergeParams lets this sub-router read :projectId from the parent route.
const router = Router({ mergeParams: true });

router.get('/', taskController.getBoard);
router.post('/', validate(createTaskSchema), taskController.createTask);
router.patch('/:taskId', validate(updateTaskSchema), taskController.updateTask);
router.delete('/:taskId', taskController.deleteTask);
router.patch('/:taskId/move', validate(moveTaskSchema), taskController.moveTask);

export default router;
