import { mutationOptions } from "@tanstack/react-query";
import { api } from "@/lib/api";

export const deleteConcertMutation = mutationOptions({
  mutationFn: (concertId: string) =>
    api(`/admin/concerts/${concertId}`, { method: "DELETE" }),
});
