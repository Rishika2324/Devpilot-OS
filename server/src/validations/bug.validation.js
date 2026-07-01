import { z } from 'zod';
import { BUG_STATUS, BUG_SEVERITY, BUG_PRIORITY } from '../models/Bug.js';

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid id');

// Note: multipart form fields arrive as strings, so labels may be a CSV string.
const labels = z
  .union([z.string(), z.array(z.string())])
  .optional()
  .transform((v) => {
    if (!v) return [];
    return Array.isArray(v) ? v : v.split(',').map((s) => s.trim()).filter(Boolean);
  });

export const createBugSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters').max(200),
  description: z.string().max(8000).optional().default(''),
  stepsToReproduce: z.string().max(4000).optional().default(''),
  project: objectId.nullable().optional(),
  severity: z.enum(Object.values(BUG_SEVERITY)).optional(),
  priority: z.enum(Object.values(BUG_PRIORITY)).optional(),
  assignee: objectId.nullable().optional(),
  environment: z.string().max(200).optional().default(''),
  labels,
});

export const updateBugSchema = z.object({
  title: z.string().min(3).max(200).optional(),
  description: z.string().max(8000).optional(),
  stepsToReproduce: z.string().max(4000).optional(),
  status: z.enum(Object.values(BUG_STATUS)).optional(),
  severity: z.enum(Object.values(BUG_SEVERITY)).optional(),
  priority: z.enum(Object.values(BUG_PRIORITY)).optional(),
  assignee: objectId.nullable().optional(),
  environment: z.string().max(200).optional(),
  labels,
});

export const commentSchema = z.object({
  body: z.string().min(1, 'Comment cannot be empty').max(4000),
});
