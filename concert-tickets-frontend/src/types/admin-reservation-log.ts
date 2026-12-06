import type { ReservationLog } from "./reservation-log";

/** One reserve / cancel by any user, from GET /admin/reservations. */
export interface AdminReservationLog extends ReservationLog {
  userName: string;
}
