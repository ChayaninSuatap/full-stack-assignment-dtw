"use client";

import { usePathname, useRouter } from "next/navigation";
import { type FC, type ReactNode, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { PageLoading } from "@/components/PageLoading";
import { meQuery } from "@/services/me-query";
import { loginActions } from "@/lib/stores/login-store";
import { homeFor } from "@/lib/roles";
import type { Role } from "@/types/role";

interface RequireRoleProps {
  role: Role;
  children: ReactNode;
}

/**
 * Client-side route guard (the app is a static SPA):
 * not logged in → /login (back here afterwards), other role → their own home.
 * It only decides what to show; the API checks the cookie and role itself.
 */
export const RequireRole: FC<RequireRoleProps> = ({ role, children }) => {
  const { data: user, error, isLoadingError } = useQuery(meQuery);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (user === null) {
      loginActions.requireLogin(pathname);
      router.replace("/login");
    } else if (user && user.role !== role) {
      router.replace(homeFor(user.role));
    }
  }, [user, role, router, pathname]);

  if (isLoadingError) {
    return (
      <p role="alert" className="p-8 text-base text-destructive">
        {error.message}
      </p>
    );
  }
  if (user?.role !== role) return <PageLoading />;
  return children;
};
