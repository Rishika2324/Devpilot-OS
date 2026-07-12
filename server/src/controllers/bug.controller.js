import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/ApiResponse.js';
import * as bugService from '../services/bug.service.js';

/** Maps a Multer file to our attachment sub-document shape. */
function mapFiles(files = []) {
  return files.map((f) => ({
    filename: f.filename,
    originalName: f.originalname,
    url: `/uploads/${f.filename}`,
    size: f.size,
    mimetype: f.mimetype,
  }));
}

/** GET /bugs */
export const listBugs = asyncHandler(async (req, res) => {
  const data = await bugService.listBugs(req.query);
  sendSuccess(res, { message: 'Bugs', data });
});

/** GET /bugs/stats */
export const getStats = asyncHandler(async (req, res) => {
  const stats = await bugService.bugStats();
  sendSuccess(res, { message: 'Bug stats', data: { stats } });
});

/** GET /bugs/:id */
export const getBug = asyncHandler(async (req, res) => {
  const bug = await bugService.getBug(req.params.id);
  sendSuccess(res, { message: 'Bug', data: { bug } });
});

/** POST /bugs  (multipart: fields + optional attachments) */
export const createBug = asyncHandler(async (req, res) => {
  const bug = await bugService.createBug(req.user._id, req.body, mapFiles(req.files));
  sendSuccess(res, { statusCode: 201, message: 'Bug created', data: { bug } });
});

/** PATCH /bugs/:id */
export const updateBug = asyncHandler(async (req, res) => {
  const bug = await bugService.updateBug(req.user._id, req.params.id, req.body);
  sendSuccess(res, { message: 'Bug updated', data: { bug } });
});

/** DELETE /bugs/:id */
export const deleteBug = asyncHandler(async (req, res) => {
  const result = await bugService.deleteBug(req.params.id);
  sendSuccess(res, { message: 'Bug deleted', data: result });
});

/** POST /bugs/:id/comments */
export const addComment = asyncHandler(async (req, res) => {
  const bug = await bugService.addComment(req.params.id, req.user._id, req.body.body);
  sendSuccess(res, { statusCode: 201, message: 'Comment added', data: { bug } });
});

/** POST /bugs/:id/attachments  (multipart) */
export const addAttachments = asyncHandler(async (req, res) => {
  const bug = await bugService.addAttachments(req.params.id, mapFiles(req.files));
  sendSuccess(res, { message: 'Attachments added', data: { bug } });
});
