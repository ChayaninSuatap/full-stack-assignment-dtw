import type { FieldValues, UseFormSetError } from "react-hook-form";
import { toast } from "sonner";
import { ApiError } from "./api";

/**
 * Shows a failed submit as a toast. Field errors come from the Zod resolver
 * before the request is sent, so the server's message only needs a toast.
 *
 * It also records a `root.server` error, so `formState.isSubmitSuccessful`
 * stays false and the submit button is enabled again.
 */
export const showFormError = <T extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<T>,
): void => {
  const message =
    error instanceof ApiError
      ? error.message
      : "Something went wrong. Please try again.";
  setError("root.server", { type: "server", message });
  toast.error(message);
};
