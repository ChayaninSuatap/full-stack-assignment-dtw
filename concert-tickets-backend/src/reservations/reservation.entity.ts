import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Concert } from '../concerts/concert.entity.js';
import { User } from '../users/user.entity.js';
import { ReservationStatus } from './reservation-status.enum.js';

/** One seat for one user at one concert. Cancelling keeps the row. */
@Entity('reservations')
// One active reservation per user per concert; after a cancel they may book again
@Index('UQ_reservations_user_concert_active', ['userId', 'concertId'], {
  unique: true,
  where: `"status" = 'ACTIVE'`,
})
@Index('IDX_reservations_concert_active', ['concertId'], {
  where: `"status" = 'ACTIVE'`,
})
export class Reservation {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'user_id', type: 'uuid' })
  userId: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({ name: 'concert_id', type: 'uuid' })
  concertId: string;

  @ManyToOne(() => Concert)
  @JoinColumn({ name: 'concert_id' })
  concert: Concert;

  @Column({
    type: 'enum',
    enum: ReservationStatus,
    enumName: 'reservation_status',
    default: ReservationStatus.ACTIVE,
  })
  status: ReservationStatus;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @Column({ name: 'cancelled_at', type: 'timestamptz', nullable: true })
  cancelledAt: Date | null;
}

/** What the API returns for a reservation. */
export type ReservationResponse = Pick<
  Reservation,
  'id' | 'concertId' | 'status' | 'createdAt'
>;

export const toReservationResponse = (
  reservation: Reservation,
): ReservationResponse => {
  return {
    id: reservation.id,
    concertId: reservation.concertId,
    status: reservation.status,
    createdAt: reservation.createdAt,
  };
};
