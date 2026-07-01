import { Router } from 'express';
import * as bugController from '../controllers/bug.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import { uploadAttachments } from '../middlewares/upload.middleware.js';
import {
  createBugSchema,
  updateBugSchema,
  commentSchema,
} from '../validations/bug.validation.js';

const router = Router();

router.use(authenticate);

router.get('/', bugController.listBugs);
router.get('/stats', bugController.getStats);
router.get('/:id', bugController.getBug);

// File uploads run before validation so multipart text fields populate req.body.
router.post('/', uploadAttachments, validate(createBugSchema), bugController.createBug);
router.patch('/:id', validate(updateBugSchema), bugController.updateBug);
router.delete('/:id', bugController.deleteBug);

router.post('/:id/comments', validate(commentSchema), bugController.addComment);
router.post('/:id/attachments', uploadAttachments, bugController.addAttachments);

export default router;
