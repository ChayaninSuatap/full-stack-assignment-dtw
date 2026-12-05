import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { DataSource } from 'typeorm';
import { Concert } from '../concerts/concert.entity.js';
import { ReservationAction } from './reservation-action.enum.js';
import { ReservationLog } from './reservation-log.entity.js';
import { ReservationStatus } from './reservation-status.enum.js';
import {
  Reservation,
  type ReservationResponse,
  toReservationResponse,
} from './reservation.entity.js';

@Injectable()
export class ReservationsService {
  constructor(private readonly dataSource: DataSource) {}

  /**
   * Books one seat. The concert row stays locked (`FOR UPDATE`) until the
   * transaction ends, so requests for the same concert run one at a time and
   * the seat count can't be overbooked.
   * 404 if the concert is missing or deleted; 409 if already reserved or full.
   */
  async reserve(
    userId: string,
    concertId: string,
  ): Promise<ReservationResponse> {
    return this.dataSource.transaction(async (manager) => {
      const concert = await manager.findOne(Concert, {
        where: { id: concertId },
        // lock what try to select such concert row for updating
        lock: { mode: 'pessimistic_write' },
      });
      if (!concert) throw new NotFoundException('Concert not found');

      const conditions = { concertId, status: ReservationStatus.ACTIVE };
      if (await manager.existsBy(Reservation, { ...conditions, userId })) {
        throw new ConflictException('You have already reserved this concert');
      }
      if (
        (await manager.countBy(Reservation, conditions)) >= concert.totalSeats
      ) {
        throw new ConflictException('Concert is full');
      }

      const reservation = await manager.save(
        manager.create(Reservation, { userId, concertId }),
      );
      await manager.insert(ReservationLog, {
        userId,
        concertId,
        action: ReservationAction.RESERVE,
      });
      return toReservationResponse(reservation);
    });
  }

  /**
   * Cancels the user's active reservation and frees the seat.
   * The update matches only an ACTIVE row, so a double cancel can't log twice.
   * 404 if the user has no active reservation for this concert.
   */
  async cancel(userId: string, concertId: string): Promise<void> {
    await this.dataSource.transaction(async (manager) => {
      const { affected } = await manager.update(
        Reservation,
        { userId, concertId, status: ReservationStatus.ACTIVE },
        { status: ReservationStatus.CANCELLED, cancelledAt: new Date() },
      );
      if (!affected) throw new NotFoundException('Reservation not found');

      await manager.insert(ReservationLog, {
        userId,
        concertId,
        action: ReservationAction.CANCEL,
      });
    });
  }
}
