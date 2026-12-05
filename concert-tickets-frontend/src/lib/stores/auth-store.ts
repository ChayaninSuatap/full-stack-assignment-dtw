import { atom, onMount } from "nanostores";
import { toast } from "sonner";
import { ApiError, api } from "../api";
import type { User } from "@/types/user";

export type AuthStore =
  | { status: "loading"; user: null }
  | { status: "authenticated"; user: User }
  | { status: "guest"; user: null };

/**
 * Who is signed in (nanostores atom; read it in components with
 * `useStore($auth)`). The tokens themselves are httpOnly cookies set by
 * NestJS, so JavaScript never reads them — GET /auth/me says who we are.
 */
export const $auth = atom<AuthStore>({ status: "loading", user: null });

/**
 * Tells the other tabs that the signed-in user changed (login, register,
 * logout): they reload and ask GET /auth/me again. Open while $auth is mounted.
 */
let authChannel: BroadcastChannel | null = null;

/**
 * Actions that change $auth, grouped so call sites read as
 * `authActions.setUser(user)` — clearly the auth store, not a local helper.
 */
export const authActions = {
  /** After login / register. */
  setUser: (user: User): void => {
    $auth.set({ status: "authenticated", user });
    authChannel?.postMessage("changed");
  },

  /** NestJS clears the cookies; the full page load resets every store. */
  logout: async (): Promise<void> => {
    await api("/auth/logout", { method: "POST" });
    authChannel?.postMessage("changed");
    location.replace("/login");
  },
};

/** GET /auth/me once, the first time a component reads $auth. */
const loadSession = async (): Promise<void> => {
  try {
    const user = await api<User>("/auth/me");
    $auth.set({ status: "authenticated", user });
  } catch (error) {
    $auth.set({ status: "guest", user: null });
    if (!(error instanceof ApiError && error.status === 401)) {
      toast.error(
        error instanceof ApiError ? error.message : "Something went wrong",
      );
    }
  }
};

// Runs when the first component subscribes (pages that need auth).
// Pages that never read $auth skip /auth/me.
onMount($auth, () => {
  // Pages are also pre-rendered in Node: keep "loading" there, ask only in the browser
  if (typeof window === "undefined") return;
  if ($auth.get().status === "loading") void loadSession();

  authChannel = new BroadcastChannel("auth");
  authChannel.onmessage = () => location.reload();
  return () => {
    authChannel?.close();
    authChannel = null;
  };
});
