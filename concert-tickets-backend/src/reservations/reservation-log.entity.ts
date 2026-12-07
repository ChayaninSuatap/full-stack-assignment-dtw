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
import { ReservationAction } from './reservation-action.enum.js';

/** Audit trail: one row per reserve / cancel, never updated. */
@Entity('reservation_logs')
@Index('IDX_reservation_logs_user_created_at', ['userId', 'createdAt'])
@Index('IDX_reservation_logs_created_at', ['createdAt'])
@Index('IDX_reservation_logs_cancel', ['action'], {
  where: `"action" = 'CANCEL'`,
})
export class ReservationLog {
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
    enum: ReservationAction,
    enumName: 'reservation_action',
  })
  action: ReservationAction;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;
}

/** What the API returns for a log row: the concert's name instead of its id. */
export type ReservationLogResponse = Pick<
  ReservationLog,
  'id' | 'action' | 'createdAt'
> & { concertName: string };

/** Needs `concert` loaded (deleted concerts included). */
export const toReservationLogResponse = (
  log: ReservationLog,
): ReservationLogResponse => {
  return {
    id: log.id,
    action: log.action,
    createdAt: log.createdAt,
    concertName: log.concert.name,
  };
};

/** Admin audit row: also who did it. */
export type AdminReservationLogResponse = ReservationLogResponse & {
  userName: string;
};

/** Needs `user` and `concert` loaded (deleted concerts included). */
export const toAdminReservationLogResponse = (
  log: ReservationLog,
): AdminReservationLogResponse => {
  return { ...toReservationLogResponse(log), userName: log.user.name };
};
