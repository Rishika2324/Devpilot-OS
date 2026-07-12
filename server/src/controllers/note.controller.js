import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/ApiResponse.js';
import * as noteService from '../services/note.service.js';

/** GET /notes */
export const listNotes = asyncHandler(async (req, res) => {
  const data = await noteService.listNotes(req.user._id, req.query);
  sendSuccess(res, { message: 'Notes', data });
});

/** GET /notes/:id */
export const getNote = asyncHandler(async (req, res) => {
  const note = await noteService.getNote(req.user._id, req.params.id);
  sendSuccess(res, { message: 'Note', data: { note } });
});

/** POST /notes */
export const createNote = asyncHandler(async (req, res) => {
  const note = await noteService.createNote(req.user._id, req.body);
  sendSuccess(res, { statusCode: 201, message: 'Note created', data: { note } });
});

/** PATCH /notes/:id */
export const updateNote = asyncHandler(async (req, res) => {
  const note = await noteService.updateNote(req.user._id, req.params.id, req.body);
  sendSuccess(res, { message: 'Note updated', data: { note } });
});

/** DELETE /notes/:id */
export const deleteNote = asyncHandler(async (req, res) => {
  const result = await noteService.deleteNote(req.user._id, req.params.id);
  sendSuccess(res, { message: 'Note deleted', data: result });
});

/** POST /notes/:id/pin */
export const togglePin = asyncHandler(async (req, res) => {
  const note = await noteService.togglePin(req.user._id, req.params.id);
  sendSuccess(res, { message: 'Note pin toggled', data: { note } });
});
