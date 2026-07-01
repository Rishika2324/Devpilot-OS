import { Task, TASK_STATUS } from '../models/Task.js';
import { ApiError } from '../utils/ApiError.js';
import { getAccessibleProject } from './project.service.js';

const populateUsers = [
  { path: 'assignee', select: 'name email avatarUrl' },
  { path: 'reporter', select: 'name email avatarUrl' },
];

/**
 * Returns all tasks for a project grouped into Kanban columns, each ordered.
 * Shape: { backlog: [...], todo: [...], in_progress: [...], done: [...] }
 */
export async function getBoard(projectId, userId) {
  await getAccessibleProject(projectId, userId); // authorization gate

  const tasks = await Task.find({ project: projectId })
    .sort({ order: 1, createdAt: 1 })
    .populate(populateUsers)
    .lean();

  const board = Object.values(TASK_STATUS).reduce((acc, col) => {
    acc[col] = [];
    return acc;
  }, {});
  for (const task of tasks) board[task.status].push(task);
  return board;
}

export async function createTask(projectId, userId, payload) {
  await getAccessibleProject(projectId, userId);

  const status = payload.status || TASK_STATUS.BACKLOG;
  // Place new task at the bottom of its column.
  const last = await Task.findOne({ project: projectId, status }).sort({ order: -1 });
  const order = last ? last.order + 1 : 0;

  const task = await Task.create({
    ...payload,
    status,
    order,
    project: projectId,
    reporter: userId,
  });
  return task.populate(populateUsers);
}

export async function updateTask(projectId, taskId, userId, payload) {
  await getAccessibleProject(projectId, userId);
  const task = await Task.findOne({ _id: taskId, project: projectId });
  if (!task) throw ApiError.notFound('Task not found');

  Object.assign(task, payload);
  await task.save();
  return task.populate(populateUsers);
}

export async function deleteTask(projectId, taskId, userId) {
  await getAccessibleProject(projectId, userId);
  const task = await Task.findOneAndDelete({ _id: taskId, project: projectId });
  if (!task) throw ApiError.notFound('Task not found');
  return { deleted: true };
}

/**
 * Move a task to a target column at a target index, then renumber every task
 * in the affected column(s) so `order` stays contiguous (0,1,2,...).
 */
export async function moveTask(projectId, taskId, userId, { status, order }) {
  await getAccessibleProject(projectId, userId);
  const task = await Task.findOne({ _id: taskId, project: projectId });
  if (!task) throw ApiError.notFound('Task not found');

  const sourceStatus = task.status;
  task.status = status;
  await task.save();

  // Renumber the destination column with the task inserted at `order`.
  const destTasks = await Task.find({
    project: projectId,
    status,
    _id: { $ne: taskId },
  }).sort({ order: 1 });

  const clampedIndex = Math.min(Math.max(order, 0), destTasks.length);
  destTasks.splice(clampedIndex, 0, task);
  await Promise.all(destTasks.map((t, i) => Task.updateOne({ _id: t._id }, { order: i })));

  // If it changed columns, also compact the source column.
  if (sourceStatus !== status) {
    const srcTasks = await Task.find({ project: projectId, status: sourceStatus }).sort({
      order: 1,
    });
    await Promise.all(srcTasks.map((t, i) => Task.updateOne({ _id: t._id }, { order: i })));
  }

  return getBoard(projectId, userId);
}
