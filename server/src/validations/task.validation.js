import { z } from 'zod';
import { TASK_STATUS } from '../models/Task.js';
import { PRIORITY } from '../models/Project.js';

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid id');

export const createTaskSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200),
  description: z.string().max(4000).optional().default(''),
  status: z.enum(Object.values(TASK_STATUS)).optional(),
  priority: z.enum(Object.values(PRIORITY)).optional(),
  assignee: objectId.nullable().optional(),
  labels: z.array(z.string().max(30)).max(10).optional(),
  dueDate: z.coerce.date().optional(),
});

export const updateTaskSchema = createTaskSchema.partial();

// Kanban drag-and-drop: move a task to a column at a given index.
export const moveTaskSchema = z.object({
  status: z.enum(Object.values(TASK_STATUS)),
  order: z.number().int().min(0),
});
