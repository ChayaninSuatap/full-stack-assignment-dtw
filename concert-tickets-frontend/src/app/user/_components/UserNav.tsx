"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { FC } from "react";
import { History, House } from "lucide-react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";

const links = [
  { href: "/user", label: "Home", icon: House },
  { href: "/user/history", label: "History", icon: History },
];

export const UserNav: FC = () => {
  const pathname = usePathname();

  return (
    <nav aria-label="Main" className="flex gap-2">
      {links.map(({ href, label, icon: Icon }) => {
        const isActive = pathname === href;
        return (
          <Button
            key={href}
            asChild
            variant="ghost"
            size="lg"
            className={cn(
              "h-11 px-3 text-base",
              isActive && "bg-secondary text-secondary-foreground",
            )}
          >
            <Link href={href} aria-current={isActive ? "page" : undefined}>
              <Icon className="size-5" />
              {label}
            </Link>
          </Button>
        );
      })}
    </nav>
  );
};
