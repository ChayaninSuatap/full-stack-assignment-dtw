"use client";

import type { FC } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ConfirmButton } from "@/components/ConfirmButton";
import { cancelReservationMutation } from "@/services/cancel-reservation-mutation";
import { concertsQuery } from "@/services/concerts-query";
import type { Concert } from "@/types/concert";

interface CancelReservationButtonProps {
  concert: Concert;
}

/** "Cancel" on a reserved concert → confirm dialog → frees the seat. */
export const CancelReservationButton: FC<CancelReservationButtonProps> = ({
  concert,
}) => {
  const queryClient = useQueryClient();
  const cancel = useMutation({
    ...cancelReservationMutation,
    onSuccess: () => {
      toast.success("Cancel successfully");
      // Returned: the button stays pending until the list shows "Reserve"
      return queryClient.invalidateQueries(concertsQuery);
    },
  });

  return (
    <ConfirmButton
      label="Cancel"
      pending={cancel.isPending}
      title="Are you sure to cancel?"
      subject={concert.name}
      confirmLabel="Yes, Cancel"
      dismissLabel="No"
      onConfirm={() => cancel.mutate(concert.id)}
    />
  );
};
