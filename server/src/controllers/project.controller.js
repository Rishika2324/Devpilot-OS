import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/ApiResponse.js';
import * as projectService from '../services/project.service.js';

/** GET /projects */
export const listProjects = asyncHandler(async (req, res) => {
  const data = await projectService.listProjects(req.user._id, {
    status: req.query.status,
    search: req.query.search,
  });
  sendSuccess(res, { message: 'Projects', data: { projects: data } });
});

/** POST /projects */
export const createProject = asyncHandler(async (req, res) => {
  const project = await projectService.createProject(req.user._id, req.body);
  sendSuccess(res, { statusCode: 201, message: 'Project created', data: { project } });
});

/** GET /projects/:projectId */
export const getProject = asyncHandler(async (req, res) => {
  const project = await projectService.getProject(req.params.projectId, req.user._id);
  sendSuccess(res, { message: 'Project', data: { project } });
});

/** PATCH /projects/:projectId */
export const updateProject = asyncHandler(async (req, res) => {
  const project = await projectService.updateProject(
    req.params.projectId,
    req.user._id,
    req.body
  );
  sendSuccess(res, { message: 'Project updated', data: { project } });
});

/** DELETE /projects/:projectId */
export const deleteProject = asyncHandler(async (req, res) => {
  const result = await projectService.deleteProject(req.params.projectId, req.user._id);
  sendSuccess(res, { message: 'Project deleted', data: result });
});
