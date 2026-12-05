import type { FC, ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

interface SubmitButtonProps {
  pending: boolean;
  children: ReactNode;
}

/** Full-width bright-blue (cta) submit for the auth forms; disabled while pending. */
export const SubmitButton: FC<SubmitButtonProps> = ({ pending, children }) => {
  return (
    <Button
      type="submit"
      size="lg"
      disabled={pending}
      aria-busy={pending}
      className="h-14 w-full bg-cta text-xl text-cta-foreground hover:bg-cta/90"
    >
      {pending && <Spinner className="size-5" />}
      {children}
    </Button>
  );
};
