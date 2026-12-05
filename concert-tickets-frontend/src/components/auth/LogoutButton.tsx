"use client";

import { type FC, useState } from "react";
import { toast } from "sonner";
import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { authActions } from "@/lib/stores/auth-store";

interface LogoutButtonProps {
  className?: string;
}

export const LogoutButton: FC<LogoutButtonProps> = ({ className }) => {
  const [pending, setPending] = useState(false);

  const logout = async () => {
    setPending(true);
    try {
      await authActions.logout();
    } catch {
      setPending(false);
      toast.error("Could not log out. Please try again.");
    }
  };

  return (
    <Button
      type="button"
      variant="outline"
      size="lg"
      className={className}
      onClick={logout}
      disabled={pending}
    >
      <LogOut />
      Logout
    </Button>
  );
};
