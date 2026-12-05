import { z } from "zod";

// Mirror of the backend schema (concert-tickets-backend/src/concerts/concerts.dto.ts).
// Keep the messages and limits in step.
export const createConcertSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Concert name is required")
    .max(100, "Concert name must be at most 100 characters"),
  description: z
    .string()
    .trim()
    .min(1, "Description is required")
    .max(1000, "Description must be at most 1000 characters"),
  // The input registers with valueAsNumber: an empty field is NaN
  totalSeats: z
    .number("Total seats is required and must be a number")
    .int("Total seats must be a whole number")
    .min(1, "Total seats must be at least 1")
    .max(100000, "Total seats must be at most 100000"),
});
export type CreateConcertValues = z.infer<typeof createConcertSchema>;
