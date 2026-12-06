"use client";

import type { FC } from "react";
import { useMutation } from "@tanstack/react-query";
import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { logoutMutation } from "@/services/logout-mutation";

interface LogoutButtonProps {
  className?: string;
}

/** The full page load after logout clears every cache and store. */
export const LogoutButton: FC<LogoutButtonProps> = ({ className }) => {
  const logout = useMutation({
    ...logoutMutation,
    onSuccess: () => location.replace("/login"),
  });

  return (
    <Button
      type="button"
      variant="ghost"
      size="lg"
      className={className}
      onClick={() => logout.mutate()}
      disabled={logout.isPending || logout.isSuccess}
    >
      <LogOut className="size-5" />
      Logout
    </Button>
  );
};
