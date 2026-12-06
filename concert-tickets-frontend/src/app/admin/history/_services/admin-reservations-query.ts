import { queryOptions } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { AdminReservationLog } from "@/types/admin-reservation-log";

/** Every user's reserve / cancel history (audit trail), newest first. */
export const adminReservationsQuery = queryOptions({
  queryKey: ["admin", "reservations"],
  queryFn: () => api<AdminReservationLog[]>("/admin/reservations"),
});
