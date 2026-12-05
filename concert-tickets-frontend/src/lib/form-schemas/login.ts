import { z } from "zod";
import { email } from "./email";

// Mirror of the backend login schema (concert-tickets-backend/src/auth/auth.dto.ts).
export const loginSchema = z.object({
  email,
  password: z.string().min(1, "Password is required").max(72),
});
export type LoginValues = z.infer<typeof loginSchema>;
