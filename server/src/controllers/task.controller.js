import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/ApiResponse.js';
import * as taskService from '../services/task.service.js';

/** GET /projects/:projectId/tasks — returns the Kanban board (grouped by column) */
export const getBoard = asyncHandler(async (req, res) => {
  const board = await taskService.getBoard(req.params.projectId, req.user._id);
  sendSuccess(res, { message: 'Board', data: { board } });
});

/** POST /projects/:projectId/tasks */
export const createTask = asyncHandler(async (req, res) => {
  const task = await taskService.createTask(req.params.projectId, req.user._id, req.body);
  sendSuccess(res, { statusCode: 201, message: 'Task created', data: { task } });
});

/** PATCH /projects/:projectId/tasks/:taskId */
export const updateTask = asyncHandler(async (req, res) => {
  const task = await taskService.updateTask(
    req.params.projectId,
    req.params.taskId,
    req.user._id,
    req.body
  );
  sendSuccess(res, { message: 'Task updated', data: { task } });
});

/** DELETE /projects/:projectId/tasks/:taskId */
export const deleteTask = asyncHandler(async (req, res) => {
  const result = await taskService.deleteTask(
    req.params.projectId,
    req.params.taskId,
    req.user._id
  );
  sendSuccess(res, { message: 'Task deleted', data: result });
});

/** PATCH /projects/:projectId/tasks/:taskId/move — Kanban drag-and-drop */
export const moveTask = asyncHandler(async (req, res) => {
  const board = await taskService.moveTask(
    req.params.projectId,
    req.params.taskId,
    req.user._id,
    req.body
  );
  sendSuccess(res, { message: 'Task moved', data: { board } });
});
