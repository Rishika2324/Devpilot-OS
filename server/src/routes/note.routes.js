import { Router } from 'express';
import * as noteController from '../controllers/note.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import { createNoteSchema, updateNoteSchema } from '../validations/note.validation.js';

const router = Router();

router.use(authenticate);

router.get('/', noteController.listNotes);
router.get('/:id', noteController.getNote);

router.post('/', validate(createNoteSchema), noteController.createNote);
router.patch('/:id', validate(updateNoteSchema), noteController.updateNote);
router.delete('/:id', noteController.deleteNote);

router.post('/:id/pin', noteController.togglePin);

export default router;
