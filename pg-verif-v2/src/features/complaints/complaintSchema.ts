import { z } from 'zod';

export const complaintCategoryValues = [
  'cleanliness',
  'food',
  'maintenance',
  'security',
  'owner',
  'other',
] as const;

export const complaintSeverityValues = ['low', 'medium', 'high', 'critical'] as const;

export const createComplaintSchema = z.object({
  title: z
    .string()
    .trim()
    .min(5, 'Title must be at least 5 characters.')
    .max(100, 'Title cannot exceed 100 characters.'),
  category: z.enum(complaintCategoryValues, {
    message: 'Please select a valid complaint category.',
  }),
  severity: z.enum(complaintSeverityValues, {
    message: 'Please select a severity level.',
  }),
  description: z
    .string()
    .trim()
    .min(20, 'Please describe your complaint in detail (at least 20 characters).')
    .max(2000, 'Description cannot exceed 2000 characters.'),
});

export type CreateComplaintFormData = z.infer<typeof createComplaintSchema>;
