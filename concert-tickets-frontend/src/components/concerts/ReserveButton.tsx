"use client";

import type { FC } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { concertsQuery } from "@/services/concerts-query";
import { reserveMutation } from "@/services/reserve-mutation";
import type { Concert } from "@/types/concert";

interface ReserveButtonProps {
  concert: Concert;
}

export const ReserveButton: FC<ReserveButtonProps> = ({ concert }) => {
  const queryClient = useQueryClient();
  const reserve = useMutation({
    ...reserveMutation,
    onSuccess: () => {
      toast.success("Reserve successfully");
      // Returned: the button stays pending until the list shows "Reserved"
      return queryClient.invalidateQueries(concertsQuery);
    },
  });

  return (
    <Button
      size="lg"
      disabled={concert.isReservedByMe || reserve.isPending}
      aria-busy={reserve.isPending}
      onClick={() => reserve.mutate(concert.id)}
      className="h-12 w-full px-6 text-lg bg-cta text-cta-foreground hover:bg-cta/90 sm:w-auto"
    >
      {reserve.isPending && <Spinner className="size-5" />}
      {concert.isReservedByMe ? "Reserved" : "Reserve"}
    </Button>
  );
};
