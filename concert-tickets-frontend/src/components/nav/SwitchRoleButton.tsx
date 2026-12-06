"use client";

import type { FC } from "react";
import { useMutation } from "@tanstack/react-query";
import { RefreshCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { loginActions } from "@/lib/stores/login-store";
import { logoutMutation } from "@/services/logout-mutation";
import type { Role } from "@/types/role";

interface SwitchRoleButtonProps {
  to: Role;
  className?: string;
}

/**
 * An account has one role, so switching = log out and open the login page
 * of the other portal.
 */
export const SwitchRoleButton: FC<SwitchRoleButtonProps> = ({
  to,
  className,
}) => {
  const logout = useMutation({
    ...logoutMutation,
    onSuccess: () => {
      loginActions.choosePortal(to);
      location.replace("/login");
    },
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
      <RefreshCcw className="size-5" />
      Switch to {to === "ADMIN" ? "Admin" : "User"}
    </Button>
  );
};
