import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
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
  ) {}

  async create(input: CreateConcertDto): Promise<ConcertResponse> {
    const concert = await this.concerts.save(this.concerts.create(input));
    return toConcertResponse(concert);
  }

  /** Soft-deleted concerts are skipped by `find`; full ones stay in the list. */
  async findAll(): Promise<ConcertListItem[]> {
    const concerts = await this.concerts.find({ order: { createdAt: 'DESC' } });
    // No reservations yet (F3): every seat is still free
    return concerts.map((concert) => ({
      ...toConcertResponse(concert),
      availableSeats: concert.totalSeats,
    }));
  }
}
