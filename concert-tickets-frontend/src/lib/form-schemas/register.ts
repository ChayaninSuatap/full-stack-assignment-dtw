import { z } from "zod";
import { email } from "./email";

// Mirror of the backend register schema (concert-tickets-backend/src/auth/auth.dto.ts)
// plus the form-only confirmPassword. Keep the limits in step.
export const registerSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, "Name is required")
      .max(100, "Name is too long"),
    email,
    // bcrypt only uses the first 72 bytes
    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .max(72, "Password must be at most 72 characters"),
    confirmPassword: z.string(),
  })
  .refine((values) => values.confirmPassword === values.password, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });
export type RegisterValues = z.infer<typeof registerSchema>;
