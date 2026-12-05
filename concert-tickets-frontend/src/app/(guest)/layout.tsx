"use client";

import { useRouter } from "next/navigation";
import { type FC, useEffect, useRef } from "react";
import { useStore } from "@nanostores/react";
import { PageLoading } from "@/components/PageLoading";
import { $auth } from "@/lib/stores/auth-store";
import { homeFor } from "@/lib/roles";

/**
 * Login / sign-up pages: the form shows only to guests, so it can't be sent
 * while GET /auth/me is still running. A user who is already signed in when
 * the page opens goes to their home. Signing in on the page is left to the
 * form, which knows where to go next ($login.next).
 */
const GuestLayout: FC<LayoutProps<"/">> = ({ children }) => {
  const state = useStore($auth);
  const router = useRouter();
  const checked = useRef(false);

  useEffect(() => {
    if (state.status === "loading" || checked.current) return;
    checked.current = true;
    if (state.status === "authenticated") {
      router.replace(homeFor(state.user.role));
    }
  }, [state, router]);

  if (state.status !== "guest") return <PageLoading />;
  return children;
};

export default GuestLayout;
