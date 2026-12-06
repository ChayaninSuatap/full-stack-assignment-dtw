import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { Concert } from '../concerts/concert.entity.js';
import { ReservationAction } from './reservation-action.enum.js';
import {
  type AdminReservationLogResponse,
  ReservationLog,
  type ReservationLogResponse,
  toAdminReservationLogResponse,
  toReservationLogResponse,
} from './reservation-log.entity.js';
import { ReservationStatus } from './reservation-status.enum.js';
import {
  Reservation,
  type ReservationResponse,
  toReservationResponse,
} from './reservation.entity.js';

/** Admin home summary: seats on sale, seats taken now, cancels ever made. */
export type AdminStatsResponse = {
  totalSeats: number;
  reserved: number;
  cancelled: number;
};

@Injectable()
export class ReservationsService {
  constructor(
    private readonly dataSource: DataSource,
    @InjectRepository(ReservationLog)
    private readonly logs: Repository<ReservationLog>,
  ) {}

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

  /** The user's own reserve / cancel log, newest first. */
  async findMyHistory(userId: string): Promise<ReservationLogResponse[]> {
    const logs = await this.logs.find({
      where: { userId },
      relations: { concert: true },
      // relations skip soft-deleted rows by default → concert would be null
      withDeleted: true,
      order: { createdAt: 'DESC' },
    });
    return logs.map(toReservationLogResponse);
  }

  /** Every user's reserve / cancel log (audit trail), newest first. */
  async findAllHistory(): Promise<AdminReservationLogResponse[]> {
    const logs = await this.logs.find({
      relations: { user: true, concert: true },
      withDeleted: true,
      order: { createdAt: 'DESC' },
    });
    return logs.map(toAdminReservationLogResponse);
  }

  /**
   * `totalSeats` and `reserved` cover concerts that are not deleted;
   * `cancelled` counts every cancel in the log.
   */
  async getStats(): Promise<AdminStatsResponse> {
    const { manager } = this.dataSource;
    const [totalSeats, reserved, cancelled] = await Promise.all([
      manager.sum(Concert, 'totalSeats'),
      manager
        .createQueryBuilder(Reservation, 'reservation')
        .innerJoin('reservation.concert', 'concert')
        .where('reservation.status = :status', {
          status: ReservationStatus.ACTIVE,
        })
        .andWhere('concert.deletedAt IS NULL')
        .getCount(),
      this.logs.countBy({ action: ReservationAction.CANCEL }),
    ]);
    return { totalSeats: totalSeats ?? 0, reserved, cancelled };
  }
}
