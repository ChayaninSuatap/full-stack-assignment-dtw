"use client";

import type { FC } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { ConfirmButton } from "@/components/ConfirmButton";
import { adminStatsQuery } from "@/services/admin-stats-query";
import { concertsQuery } from "@/services/concerts-query";
import { deleteConcertMutation } from "@/services/delete-concert-mutation";
import type { Concert } from "@/types/concert";

interface DeleteConcertButtonProps {
  concert: Concert;
}

/** Admin "Delete" on a concert → confirm dialog → removes it from the list. */
export const DeleteConcertButton: FC<DeleteConcertButtonProps> = ({
  concert,
}) => {
  const queryClient = useQueryClient();
  const deleteConcert = useMutation({
    ...deleteConcertMutation,
    onSuccess: () => {
      toast.success("Delete successfully");
      void queryClient.invalidateQueries(adminStatsQuery);
      // Returned: the button stays pending until the card leaves the list
      return queryClient.invalidateQueries(concertsQuery);
    },
  });

  return (
    <ConfirmButton
      label="Delete"
      icon={Trash2}
      pending={deleteConcert.isPending}
      title="Are you sure to delete?"
      subject={concert.name}
      confirmLabel="Yes, Delete"
      dismissLabel="Cancel"
      onConfirm={() => deleteConcert.mutate(concert.id)}
    />
  );
};
