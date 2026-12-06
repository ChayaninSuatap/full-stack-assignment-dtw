"use client";

import { type FC, useState } from "react";
import { Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import type { Role } from "@/types/role";
import { SidebarNav } from "./SidebarNav";

interface SidebarProps {
  role: Role;
}

/** Left column from tablet up; on mobile a top bar that opens it as a drawer. */
export const Sidebar: FC<SidebarProps> = ({ role }) => {
  const [open, setOpen] = useState(false);
  const title = role === "ADMIN" ? "Admin" : "User";

  return (
    <>
      <header className="sticky top-0 z-10 flex items-center justify-between border-b border-border bg-card px-4 py-3 sm:hidden">
        <p className="text-2xl font-bold">{title}</p>
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon-lg" aria-label="Open menu">
              <Menu className="size-6" />
            </Button>
          </SheetTrigger>
          <SheetContent
            side="left"
            aria-describedby={undefined}
            className="gap-6 bg-card px-3 py-12 data-[side=left]:w-(--sidebar-width)"
          >
            <SheetTitle className="px-2 text-3xl font-bold text-foreground">
              {title}
            </SheetTitle>
            <SidebarNav role={role} onNavigate={() => setOpen(false)} />
          </SheetContent>
        </Sheet>
      </header>

      <aside className="sticky top-0 hidden h-dvh w-(--sidebar-width) shrink-0 flex-col gap-6 border-r border-border bg-card px-3 py-12 sm:flex">
        <p className="px-2 text-3xl font-bold">{title}</p>
        <SidebarNav role={role} />
      </aside>
    </>
  );
};
