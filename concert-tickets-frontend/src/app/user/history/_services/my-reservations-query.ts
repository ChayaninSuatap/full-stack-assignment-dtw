import { queryOptions } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { ReservationLog } from "@/types/reservation-log";

/** The signed-in user's reserve / cancel history, newest first. */
export const myReservationsQuery = queryOptions({
  queryKey: ["me", "reservations"],
  queryFn: () => api<ReservationLog[]>("/me/reservations"),
});
