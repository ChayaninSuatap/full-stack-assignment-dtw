import { Controller, Get } from '@nestjs/common';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { Role } from '../users/role.enum.js';
import { ReservationsService } from './reservations.service.js';

/** Audit trail of every user's reservations: ADMIN only (USER → 403). */
@Controller('admin/reservations')
@Roles([Role.ADMIN])
export class AdminReservationsController {
  constructor(private readonly reservations: ReservationsService) {}

  /** Every reserve / cancel by any user, deleted concerts included, newest first. */
  @Get()
  findAllHistory() {
    return this.reservations.findAllHistory();
  }
}
