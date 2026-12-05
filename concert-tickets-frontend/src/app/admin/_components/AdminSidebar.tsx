"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { FC } from "react";
import { House } from "lucide-react";
import { cn } from "cn";
import { LogoutButton } from "@/components/auth/LogoutButton";
import { Button } from "@/components/ui/button";

/** Admin navigation: a top bar on mobile, a left column from tablet up. */
export const AdminSidebar: FC = () => {
  const pathname = usePathname();
  const isHome = pathname === "/admin";

  return (
    <aside className="flex items-center gap-2 border-b border-border bg-card px-4 py-3 sm:sticky sm:top-0 sm:h-dvh sm:w-(--sidebar-width) sm:shrink-0 sm:flex-col sm:items-stretch sm:gap-6 sm:border-r sm:border-b-0 sm:px-3 sm:py-12">
      <p className="px-2 text-xl font-bold sm:text-3xl">Admin</p>
      <nav aria-label="Main" className="flex-1">
        <Button
          asChild
          variant="ghost"
          size="lg"
          className={cn(
            "h-11 w-full justify-start px-3 text-base",
            isHome && "bg-secondary text-secondary-foreground",
          )}
        >
          <Link href="/admin" aria-current={isHome ? "page" : undefined}>
            <House className="size-5" />
            Home
          </Link>
        </Button>
      </nav>
      <LogoutButton className="sm:justify-start" />
    </aside>
  );
};
