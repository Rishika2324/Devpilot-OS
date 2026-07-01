import { z } from 'zod';
import { PROJECT_STATUS, PRIORITY } from '../models/Project.js';

export const createProjectSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(120),
  key: z
    .string()
    .min(2, 'Key must be 2-6 characters')
    .max(6)
    .regex(/^[A-Za-z]+$/, 'Key must be letters only')
    .transform((v) => v.toUpperCase()),
  description: z.string().max(2000).optional().default(''),
  status: z.enum(Object.values(PROJECT_STATUS)).optional(),
  priority: z.enum(Object.values(PRIORITY)).optional(),
  color: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/, 'Color must be a hex value')
    .optional(),
  deadline: z.coerce.date().optional(),
});

export const updateProjectSchema = createProjectSchema.partial().extend({
  key: createProjectSchema.shape.key.optional(),
});
