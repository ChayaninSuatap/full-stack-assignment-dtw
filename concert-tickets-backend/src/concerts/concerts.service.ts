import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  Concert,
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
}
