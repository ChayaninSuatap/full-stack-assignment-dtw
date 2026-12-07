import { mutationOptions } from "@tanstack/react-query";
import { api } from "@/lib/api";

/** NestJS revokes the refresh token and clears the auth cookies. */
export const logoutMutation = mutationOptions({
  mutationFn: () => api("/auth/logout", { method: "POST" }),
});
