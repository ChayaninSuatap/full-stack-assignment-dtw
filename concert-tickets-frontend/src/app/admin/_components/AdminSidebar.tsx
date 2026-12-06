"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { FC } from "react";
import { History, House } from "lucide-react";
import { cn } from "cn";
import { LogoutButton } from "@/components/auth/LogoutButton";
import { Button } from "@/components/ui/button";

const links = [
  { href: "/admin", label: "Home", icon: House },
  { href: "/admin/history", label: "History", icon: History },
];

/** Admin navigation: a top bar on mobile, a left column from tablet up. */
export const AdminSidebar: FC = () => {
  const pathname = usePathname();

  return (
    <aside className="flex items-center gap-2 border-b border-border bg-card px-4 py-3 sm:sticky sm:top-0 sm:h-dvh sm:w-(--sidebar-width) sm:shrink-0 sm:flex-col sm:items-stretch sm:gap-6 sm:border-r sm:border-b-0 sm:px-3 sm:py-12">
      <p className="px-2 text-xl font-bold sm:text-3xl">Admin</p>
      <nav aria-label="Main" className="flex flex-1 gap-2 sm:flex-col">
        {links.map(({ href, label, icon: Icon }) => {
          const isActive = pathname === href;
          return (
            <Button
              key={href}
              asChild
              variant="ghost"
              size="lg"
              className={cn(
                "h-11 justify-start px-3 text-base sm:w-full",
                isActive && "bg-secondary text-secondary-foreground",
              )}
            >
              <Link href={href} aria-current={isActive ? "page" : undefined}>
                <Icon className="size-5" />
                <span className="sr-only sm:not-sr-only">{label}</span>
              </Link>
            </Button>
          );
        })}
      </nav>
      <LogoutButton className="sm:justify-start" />
    </aside>
  );
};
