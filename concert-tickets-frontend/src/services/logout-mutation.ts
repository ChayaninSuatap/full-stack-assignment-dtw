import { mutationOptions } from "@tanstack/react-query";
import { api } from "@/lib/api";

/** NestJS clears the auth cookies. */
export const logoutMutation = mutationOptions({
  mutationFn: () => api("/auth/logout", { method: "POST" }),
});
