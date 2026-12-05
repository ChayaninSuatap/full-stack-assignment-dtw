/** One reserve / cancel from GET /me/reservations. */
export interface ReservationLog {
  id: string;
  action: "RESERVE" | "CANCEL";
  /** Kept even after the concert is deleted. */
  concertName: string;
  createdAt: string;
}
