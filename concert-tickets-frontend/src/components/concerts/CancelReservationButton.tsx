"use client";

import type { FC } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { X } from "lucide-react";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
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
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button
          size="lg"
          disabled={cancel.isPending}
          aria-busy={cancel.isPending}
          className="h-12 w-full px-6 text-lg bg-destructive text-destructive-foreground hover:bg-destructive/90 sm:w-auto"
        >
          {cancel.isPending && <Spinner className="size-5" />}
          Cancel
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent size="sm" className="gap-6 p-6 sm:max-w-sm">
        <AlertDialogHeader>
          <AlertDialogMedia className="rounded-full bg-destructive text-destructive-foreground">
            <X />
          </AlertDialogMedia>
          <AlertDialogTitle className="text-lg font-semibold">
            Are you sure to cancel?
          </AlertDialogTitle>
          <AlertDialogDescription className="text-base text-foreground">
            “{concert.name}”
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="m-0 border-0 bg-transparent p-0">
          <AlertDialogCancel size="lg" className="h-11">
            No
          </AlertDialogCancel>
          <AlertDialogAction
            size="lg"
            onClick={() => cancel.mutate(concert.id)}
            className="h-11 bg-destructive text-destructive-foreground hover:bg-destructive/90"
          >
            Yes, cancel
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};
