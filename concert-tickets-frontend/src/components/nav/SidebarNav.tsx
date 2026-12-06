"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { FC } from "react";
import { History, House } from "lucide-react";
import { cn } from "cn";
import { LogoutButton } from "@/components/auth/LogoutButton";
import { Button } from "@/components/ui/button";
import type { Role } from "@/types/role";
import { SwitchRoleButton } from "./SwitchRoleButton";

const links = {
  ADMIN: [
    { href: "/admin", label: "Home", icon: House },
    { href: "/admin/history", label: "History", icon: History },
  ],
  USER: [
    { href: "/user", label: "Home", icon: House },
    { href: "/user/history", label: "History", icon: History },
  ],
};

const NAV_ITEM = "h-12 w-full justify-start gap-3 px-3 text-base sm:text-lg";

interface SidebarNavProps {
  role: Role;
  /** Called when a link is clicked (closes the mobile drawer). */
  onNavigate?: () => void;
}

/** Links + switch role, and Logout pushed to the bottom of the column. */
export const SidebarNav: FC<SidebarNavProps> = ({ role, onNavigate }) => {
  const pathname = usePathname();

  return (
    <>
      <nav aria-label="Main" className="flex flex-col gap-2">
        {links[role].map(({ href, label, icon: Icon }) => {
          const isActive = pathname === href;
          return (
            <Button
              key={href}
              asChild
              variant="ghost"
              size="lg"
              className={cn(
                NAV_ITEM,
                isActive && "bg-secondary text-secondary-foreground",
              )}
            >
              <Link
                href={href}
                aria-current={isActive ? "page" : undefined}
                onClick={onNavigate}
              >
                <Icon className="size-5" />
                {label}
              </Link>
            </Button>
          );
        })}
        <SwitchRoleButton
          to={role === "ADMIN" ? "USER" : "ADMIN"}
          className={NAV_ITEM}
        />
      </nav>
      <LogoutButton className={cn(NAV_ITEM, "mt-auto")} />
    </>
  );
};
