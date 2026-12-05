import { queryOptions } from "@tanstack/react-query";
import { ApiError, api } from "@/lib/api";
import type { User } from "@/types/user";

/**
 * Who is signed in: the user, or null for a guest (GET /auth/me says 401).
 * The tokens are httpOnly cookies, so JavaScript can't read them itself.
 * Refetched when the tab gets focus, so a login / logout in another tab shows up.
 */
export const meQuery = queryOptions({
  queryKey: ["me"],
  queryFn: () =>
    api<User>("/auth/me").catch((error: unknown) => {
      if (error instanceof ApiError && error.status === 401) return null;
      throw error;
    }),
});
