/** Admin home summary from GET /admin/stats. */
export interface AdminStats {
  /** Seats of every concert that is not deleted. */
  totalSeats: number;
  /** Active reservations (concerts not deleted). */
  reserved: number;
  /** Every cancel ever made. */
  cancelled: number;
}
