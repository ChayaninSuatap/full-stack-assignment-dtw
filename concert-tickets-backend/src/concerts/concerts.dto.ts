import { z } from 'zod';

export const createConcertSchema = z.strictObject({
  name: z
    .string('Concert name is required')
    .trim()
    .min(1, 'Concert name is required')
    .max(100, 'Concert name must be at most 100 characters'),
  description: z
    .string('Description is required')
    .trim()
    .min(1, 'Description is required')
    .max(1000, 'Description must be at most 1000 characters'),
  totalSeats: z
    .number('Total seats is required and must be a number')
    .int('Total seats must be a whole number')
    .min(1, 'Total seats must be at least 1')
    .max(100000, 'Total seats must be at most 100000'),
});
export type CreateConcertDto = z.infer<typeof createConcertSchema>;
