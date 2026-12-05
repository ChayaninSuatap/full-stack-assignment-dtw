import { mutationOptions } from "@tanstack/react-query";
import { api } from "@/lib/api";

export const cancelReservationMutation = mutationOptions({
  mutationFn: (concertId: string) =>
    api(`/concerts/${concertId}/reservations`, { method: "DELETE" }),
});
