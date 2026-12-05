import { z } from "zod";

// Shared by the login and register forms. Same rules as the backend
// (concert-tickets-backend/src/auth/auth.dto.ts).
export const email = z
  .string()
  .trim()
  .min(1, "Email is required")
  .pipe(z.email("Invalid email address").max(255, "Email is too long"));
