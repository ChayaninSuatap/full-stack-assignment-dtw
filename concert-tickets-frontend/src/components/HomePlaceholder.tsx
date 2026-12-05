"use client";

import type { FC } from "react";
import { useStore } from "@nanostores/react";
import { LogoutButton } from "@/components/auth/LogoutButton";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { $auth } from "@/lib/stores/auth-store";

/**
 * Temporary home for F0: who is signed in + logout. Rendered inside
 * RequireRole, so the user is loaded. Replaced by the real homes in F1–F2.
 */
interface HomePlaceholderProps {
  area: "Admin" | "User";
}

export const HomePlaceholder: FC<HomePlaceholderProps> = ({ area }) => {
  const state = useStore($auth);
  const user = state.user;

  return (
    <main className="mx-auto w-full max-w-(--content-max-width) px-6 py-8 sm:px-10 sm:py-16">
      <header className="mb-8 flex items-center justify-between gap-4">
        <h1 className="text-3xl font-bold sm:text-4xl">{area}</h1>
        <LogoutButton />
      </header>
      {user && (
        <section>
          <Card className="gap-6 py-6 [--card-spacing:--spacing(6)] sm:py-10 sm:[--card-spacing:--spacing(10)]">
            <CardHeader className="gap-2">
              <CardTitle className="text-2xl font-medium">
                Signed in as {user.name}
              </CardTitle>
              <CardDescription className="flex items-center gap-2 text-base">
                {user.email}
                <Badge variant="secondary">{user.role}</Badge>
              </CardDescription>
            </CardHeader>
            <CardContent className="text-base text-muted-foreground">
              Concerts will appear here soon.
            </CardContent>
          </Card>
        </section>
      )}
    </main>
  );
};
