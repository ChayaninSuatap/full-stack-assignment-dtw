"use client";

import { useRouter } from "next/navigation";
import { type FC, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { PageLoading } from "@/components/PageLoading";
import { meQuery } from "@/services/me-query";
import { $login, loginActions } from "@/lib/stores/login-store";
import { homeFor } from "@/lib/roles";

/**
 * Login / sign-up pages show only to guests. Once there is a user (already
 * signed in, or the form just signed in) it goes back to the page asked for
 * ($login.next) if it belongs to the user's role, else to their home.
 */
const GuestLayout: FC<LayoutProps<"/">> = ({ children }) => {
  const { data: user, isPending } = useQuery(meQuery);
  const router = useRouter();

  useEffect(() => {
    if (!user) return;
    const { next } = $login.get();
    loginActions.clear();
    const home = homeFor(user.role);
    router.replace(next?.startsWith(home) ? next : home);
  }, [user, router]);

  if (isPending || user) return <PageLoading />;
  return children;
};

export default GuestLayout;
