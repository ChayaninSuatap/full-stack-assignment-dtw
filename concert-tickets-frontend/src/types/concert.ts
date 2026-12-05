/** A concert from GET /concerts. */
export interface Concert {
  id: string;
  name: string;
  description: string;
  totalSeats: number;
  /** The signed-in user holds an active reservation (always false for ADMIN). */
  isReservedByMe: boolean;
  createdAt: string;
}
