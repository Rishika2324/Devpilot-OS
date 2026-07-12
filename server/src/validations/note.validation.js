import { z } from 'zod';

// Note: tags may arrive as a CSV string from simple form clients.
const tags = z
  .union([z.string(), z.array(z.string())])
  .optional()
  .transform((v) => {
    if (!v) return [];
    return Array.isArray(v) ? v : v.split(',').map((s) => s.trim()).filter(Boolean);
  });

export const createNoteSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200),
  body: z.string().max(20000).optional().default(''),
  category: z.string().max(60).optional().default('General'),
  tags,
  color: z.string().max(20).optional().default('#ffffff'),
  pinned: z.boolean().optional().default(false),
});

export const updateNoteSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  body: z.string().max(20000).optional(),
  category: z.string().max(60).optional(),
  tags,
  color: z.string().max(20).optional(),
  pinned: z.boolean().optional(),
});
