import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Concert } from '../concerts/concert.entity.js';
import { User } from '../users/user.entity.js';
import { ReservationAction } from './reservation-action.enum.js';

/** Audit trail: one row per reserve / cancel, never updated. */
@Entity('reservation_logs')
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
