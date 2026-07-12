import { Project } from '../models/Project.js';
import { Task } from '../models/Task.js';
import { ApiError } from '../utils/ApiError.js';
import { ACTIVITY_ACTION } from '../models/Activity.js';
import * as activityService from './activity.service.js';

/** Filter matching projects the user owns or is a member of. */
function accessFilter(userId) {
  return { $or: [{ owner: userId }, { 'members.user': userId }] };
}

/**
 * Load a project the user is allowed to access, or throw.
 * Reused by both project and task services as an authorization gate.
 */
export async function getAccessibleProject(projectId, userId) {
  const project = await Project.findOne({ _id: projectId, ...accessFilter(userId) });
  if (!project) throw ApiError.notFound('Project not found or access denied');
  return project;
}

export async function listProjects(userId, { status, search } = {}) {
  const filter = accessFilter(userId);
  if (status) filter.status = status;
  if (search) filter.name = { $regex: search, $options: 'i' };

  const projects = await Project.find(filter)
    .sort({ updatedAt: -1 })
    .populate('owner', 'name email avatarUrl')
    .lean();

  // Attach lightweight task counts per project for the cards.
  const withCounts = await Promise.all(
    projects.map(async (p) => {
      const [total, done] = await Promise.all([
        Task.countDocuments({ project: p._id }),
        Task.countDocuments({ project: p._id, status: 'done' }),
      ]);
      return { ...p, taskCount: total, doneCount: done };
    })
  );
  return withCounts;
}

export async function createProject(userId, payload) {
  const project = await Project.create({
    ...payload,
    owner: userId,
    members: [{ user: userId, role: 'owner' }],
  });
  activityService.log(userId, ACTIVITY_ACTION.PROJECT_CREATED, project.name);
  return project.populate('owner', 'name email avatarUrl');
}

export async function getProject(projectId, userId) {
  const project = await getAccessibleProject(projectId, userId);
  return project.populate('owner', 'name email avatarUrl');
}

export async function updateProject(projectId, userId, payload) {
  const project = await getAccessibleProject(projectId, userId);
  // Only the owner may edit project settings.
  if (project.owner.toString() !== userId.toString()) {
    throw ApiError.forbidden('Only the project owner can update it');
  }
  Object.assign(project, payload);
  await project.save();
  return project.populate('owner', 'name email avatarUrl');
}

export async function deleteProject(projectId, userId) {
  const project = await getAccessibleProject(projectId, userId);
  if (project.owner.toString() !== userId.toString()) {
    throw ApiError.forbidden('Only the project owner can delete it');
  }
  await Task.deleteMany({ project: projectId }); // cascade
  await project.deleteOne();
  return { deleted: true };
}
