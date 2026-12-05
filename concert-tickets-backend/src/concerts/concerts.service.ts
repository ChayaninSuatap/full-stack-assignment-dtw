import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, Repository } from 'typeorm';
import { ReservationStatus } from '../reservations/reservation-status.enum.js';
import { Reservation } from '../reservations/reservation.entity.js';
import {
  Concert,
  type ConcertListItem,
  type ConcertResponse,
  toConcertResponse,
} from './concert.entity.js';
import type { CreateConcertDto } from './concerts.dto.js';

@Injectable()
export class ConcertsService {
  constructor(
    @InjectRepository(Concert) private readonly concerts: Repository<Concert>,
    @InjectRepository(Reservation)
    private readonly reservations: Repository<Reservation>,
  ) {}

  async create(input: CreateConcertDto): Promise<ConcertResponse> {
    const concert = await this.concerts.save(this.concerts.create(input));
    return toConcertResponse(concert);
  }

  /**
   * Soft-deleted concerts are skipped by `find`; full ones stay in the list
   * (reserving one answers 409 "Concert is full").
   */
  async findAll(userId: string): Promise<ConcertListItem[]> {
    const concerts = await this.concerts.find({ order: { createdAt: 'DESC' } });

    // Concerts the caller holds a seat at
    const mine = await this.reservations.findBy({
      userId,
      status: ReservationStatus.ACTIVE,
    });
    const myConcertIds = new Set(mine.map((r) => r.concertId));

    return concerts.map((concert) => ({
      ...toConcertResponse(concert),
      isReservedByMe: myConcertIds.has(concert.id),
    }));
  }

  /**
   * Soft delete: the row stays so reservations and logs keep their concert.
   * 404 if the concert is missing or already deleted.
   */
  async delete(id: string): Promise<void> {
    const { affected } = await this.concerts.softDelete({
      id,
      deletedAt: IsNull(),
    });
    if (!affected) throw new NotFoundException('Concert not found');
  }
}
