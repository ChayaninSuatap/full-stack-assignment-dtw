import { Controller, Get } from '@nestjs/common';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { Role } from '../users/role.enum.js';
import { ReservationsService } from './reservations.service.js';

/** Numbers for the admin home summary boxes: ADMIN only (USER → 403). */
@Controller('admin/stats')
@Roles([Role.ADMIN])
export class AdminStatsController {
  constructor(private readonly reservations: ReservationsService) {}

  @Get()
  getStats() {
    return this.reservations.getStats();
  }
}
