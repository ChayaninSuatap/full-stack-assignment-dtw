import { mutationOptions } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { LoginValues } from "@/lib/form-schemas/login";
import type { User } from "@/types/user";

/** NestJS sets the httpOnly auth cookies. */
export const loginMutation = mutationOptions({
  mutationFn: (values: LoginValues) =>
    api<{ user: User }>("/auth/login", { method: "POST", body: values }),
});
