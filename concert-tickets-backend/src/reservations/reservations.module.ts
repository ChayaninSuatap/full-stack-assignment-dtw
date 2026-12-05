import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MyReservationsController } from './my-reservations.controller.js';
import { ReservationLog } from './reservation-log.entity.js';
import { Reservation } from './reservation.entity.js';
import { ReservationsController } from './reservations.controller.js';
import { ReservationsService } from './reservations.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([Reservation, ReservationLog])],
  controllers: [ReservationsController, MyReservationsController],
  providers: [ReservationsService],
})
export class ReservationsModule {}
