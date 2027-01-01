import { z } from 'zod';

export const noticeCreateSchema = z.object({
  title: z.string().trim().min(1).max(160),
  body: z.string().trim().min(1).max(5000),
  category: z.enum(['General', 'Maintenance', 'Emergency', 'Event']).default('General'),
  targetBlock: z.string().trim().min(1).max(20).default('ALL'),
  pinned: z.boolean().default(false),
});
