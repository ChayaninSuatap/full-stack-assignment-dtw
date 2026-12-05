import type { FC } from "react";
import { Spinner } from "@/components/ui/spinner";

/** Shown while a page's data is loading (e.g. who is signed in, the concerts). */
export const PageLoading: FC = () => {
  return (
    <div className="flex min-h-[60vh] flex-1 items-center justify-center gap-2 text-muted-foreground">
      <Spinner className="size-5" />
      Loading…
    </div>
  );
};
