import { z } from 'zod';

export const serviceCreateSchema = z.object({
  category: z.enum([
    'Plumbing',
    'Electrical',
    'Carpentry',
    'Cleaning',
    'Pest Control',
    'Appliance Repair',
  ]),
  title: z.string().trim().min(1).max(120),
  description: z.string().trim().min(1).max(5000),
  priority: z.enum(['Low', 'Medium', 'High', 'Urgent']).default('Medium'),
  preferredDate: z.string().datetime().optional(),
  resident: z.string().regex(/^[a-f\d]{24}$/i).optional(),
});

export const serviceStatusSchema = z.object({
  status: z.enum(['Assigned', 'In Progress', 'Resolved', 'Closed', 'Cancelled']),
  resolutionNote: z.string().trim().max(2000).optional(),
});

export const serviceAssignSchema = z.object({
  assignedTo: z.string().regex(/^[a-f\d]{24}$/i),
});
