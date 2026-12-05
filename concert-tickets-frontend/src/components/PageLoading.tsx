import type { FC } from "react";
import { Spinner } from "@/components/ui/spinner";

/** Shown while $auth is still finding out who is signed in. */
export const PageLoading: FC = () => {
  return (
    <div className="flex min-h-[60vh] flex-1 items-center justify-center gap-2 text-muted-foreground">
      <Spinner className="size-5" />
      Loading…
    </div>
  );
};
