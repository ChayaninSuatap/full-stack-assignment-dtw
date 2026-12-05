import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Reservation } from '../reservations/reservation.entity.js';
import { AdminConcertsController } from './admin-concerts.controller.js';
import { Concert } from './concert.entity.js';
import { ConcertsController } from './concerts.controller.js';
import { ConcertsService } from './concerts.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([Concert, Reservation])],
  controllers: [ConcertsController, AdminConcertsController],
  providers: [ConcertsService],
})
export class ConcertsModule {}
