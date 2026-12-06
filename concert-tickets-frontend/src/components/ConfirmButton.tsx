"use client";

import type { FC } from "react";
import { type LucideIcon, X } from "lucide-react";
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

interface ConfirmButtonProps {
  /** Text of the red button on the card. */
  label: string;
  icon?: LucideIcon;
  pending: boolean;
  title: string;
  /** What is affected, shown quoted under the title (e.g. the concert name). */
  subject: string;
  confirmLabel: string;
  /** Text of the button that closes the dialog. */
  dismissLabel: string;
  onConfirm: () => void;
}

/** Red action button that asks "are you sure?" before running `onConfirm`. */
export const ConfirmButton: FC<ConfirmButtonProps> = ({
  label,
  icon: Icon,
  pending,
  title,
  subject,
  confirmLabel,
  dismissLabel,
  onConfirm,
}) => {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button
          size="lg"
          disabled={pending}
          aria-busy={pending}
          className="h-12 w-full px-6 text-lg bg-destructive text-destructive-foreground hover:bg-destructive/90 sm:w-auto"
        >
          {pending ? (
            <Spinner className="size-5" />
          ) : (
            Icon && <Icon className="size-5" aria-hidden />
          )}
          {label}
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent size="sm" className="gap-6 p-6 sm:max-w-sm">
        <AlertDialogHeader>
          <AlertDialogMedia className="rounded-full bg-destructive text-destructive-foreground">
            <X />
          </AlertDialogMedia>
          <AlertDialogTitle className="text-lg font-semibold">
            {title}
          </AlertDialogTitle>
          <AlertDialogDescription className="text-base text-foreground">
            “{subject}”
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="m-0 border-0 bg-transparent p-0">
          <AlertDialogCancel size="lg" className="h-11">
            {dismissLabel}
          </AlertDialogCancel>
          <AlertDialogAction
            size="lg"
            onClick={onConfirm}
            className="h-11 bg-destructive text-destructive-foreground hover:bg-destructive/90"
          >
            {confirmLabel}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};
