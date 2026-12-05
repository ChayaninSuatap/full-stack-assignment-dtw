import { mutationOptions } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { RegisterValues } from "@/lib/form-schemas/register";
import type { User } from "@/types/user";

/** NestJS creates the account and sets the httpOnly auth cookies. */
export const registerMutation = mutationOptions({
  mutationFn: ({ name, email, password }: RegisterValues) =>
    api<{ user: User }>("/auth/register", {
      method: "POST",
      body: { name, email, password },
    }),
});
