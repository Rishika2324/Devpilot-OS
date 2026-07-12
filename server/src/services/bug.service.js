import { Bug, BUG_STATUS } from '../models/Bug.js';
import { getNextSequence } from '../models/Counter.js';
import { ApiError } from '../utils/ApiError.js';
import { ACTIVITY_ACTION } from '../models/Activity.js';
import * as activityService from './activity.service.js';

const populate = [
  { path: 'reporter', select: 'name email avatarUrl' },
  { path: 'assignee', select: 'name email avatarUrl' },
  { path: 'project', select: 'name key color' },
  { path: 'comments.author', select: 'name email avatarUrl' },
];

/**
 * List bugs with filtering, keyword search, sorting and pagination.
 * Query: { status, severity, priority, assignee, project, search, page, limit, sort }
 */
export async function listBugs(query = {}) {
  const { status, severity, priority, assignee, project, search } = query;
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(query.limit) || 20));
  const sort = query.sort || '-createdAt';

  const filter = {};
  if (status) filter.status = status;
  if (severity) filter.severity = severity;
  if (priority) filter.priority = priority;
  if (assignee) filter.assignee = assignee;
  if (project) filter.project = project;
  if (search) {
    // Combine keyword match on title/description and the human ref.
    filter.$or = [
      { title: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
      { ref: { $regex: search, $options: 'i' } },
    ];
  }

  const [items, total] = await Promise.all([
    Bug.find(filter).sort(sort).skip((page - 1) * limit).limit(limit).populate(populate).lean(),
    Bug.countDocuments(filter),
  ]);

  return { items, total, page, limit, pages: Math.ceil(total / limit) };
}

/** Aggregate counts for the dashboard / board headers. */
export async function bugStats() {
  const byStatus = await Bug.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]);
  const bySeverity = await Bug.aggregate([{ $group: { _id: '$severity', count: { $sum: 1 } } }]);
  const total = await Bug.countDocuments();
  const open = await Bug.countDocuments({ status: { $in: [BUG_STATUS.OPEN, BUG_STATUS.REOPENED] } });
  return {
    total,
    open,
    byStatus: Object.fromEntries(byStatus.map((s) => [s._id, s.count])),
    bySeverity: Object.fromEntries(bySeverity.map((s) => [s._id, s.count])),
  };
}

export async function getBug(id) {
  const bug = await Bug.findById(id).populate(populate);
  if (!bug) throw ApiError.notFound('Bug not found');
  return bug;
}

export async function createBug(userId, payload, attachments = []) {
  const seq = await getNextSequence('bug');
  const bug = await Bug.create({
    ...payload,
    ref: `DP-${seq}`,
    reporter: userId,
    attachments,
  });
  activityService.log(userId, ACTIVITY_ACTION.BUG_CREATED, `${bug.ref} ${bug.title}`);
  return bug.populate(populate);
}

export async function updateBug(userId, id, payload) {
  const bug = await Bug.findById(id);
  if (!bug) throw ApiError.notFound('Bug not found');

  // Track resolution timestamp when moving in/out of a resolved state.
  if (payload.status) {
    const resolving = [BUG_STATUS.RESOLVED, BUG_STATUS.CLOSED].includes(payload.status);
    if (resolving && !bug.resolvedAt) {
      activityService.log(userId, ACTIVITY_ACTION.BUG_RESOLVED, `${bug.ref} ${bug.title}`);
    }
    bug.resolvedAt = resolving ? bug.resolvedAt || new Date() : undefined;
  }

  Object.assign(bug, payload);
  await bug.save();
  return bug.populate(populate);
}

export async function deleteBug(id) {
  const bug = await Bug.findByIdAndDelete(id);
  if (!bug) throw ApiError.notFound('Bug not found');
  return { deleted: true };
}

export async function addComment(id, userId, body) {
  const bug = await Bug.findById(id);
  if (!bug) throw ApiError.notFound('Bug not found');
  bug.comments.push({ author: userId, body });
  await bug.save();
  return bug.populate(populate);
}

export async function addAttachments(id, attachments) {
  const bug = await Bug.findById(id);
  if (!bug) throw ApiError.notFound('Bug not found');
  bug.attachments.push(...attachments);
  await bug.save();
  return bug.populate(populate);
}
