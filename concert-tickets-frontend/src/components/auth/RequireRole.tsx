"use client";

import { usePathname, useRouter } from "next/navigation";
import { type FC, type ReactNode, useEffect } from "react";
import { useStore } from "@nanostores/react";
import { PageLoading } from "@/components/PageLoading";
import { $auth } from "@/lib/stores/auth-store";
import { loginActions } from "@/lib/stores/login-store";
import { homeFor } from "@/lib/roles";
import type { Role } from "@/types/role";

/**
 * Client-side route guard (the app is a static SPA):
 * not logged in → /login (back here afterwards), other role → their own home.
 * It only decides what to show; the API checks the cookie and role itself.
 */
interface RequireRoleProps {
  role: Role;
  children: ReactNode;
}

export const RequireRole: FC<RequireRoleProps> = ({ role, children }) => {
  const state = useStore($auth);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (state.status === "guest") {
      loginActions.requireLogin(pathname);
      router.replace("/login");
    } else if (state.status === "authenticated" && state.user.role !== role) {
      router.replace(homeFor(state.user.role));
    }
  }, [state, role, router, pathname]);

  if (state.status !== "authenticated" || state.user.role !== role) {
    return <PageLoading />;
  }
  return children;
};
