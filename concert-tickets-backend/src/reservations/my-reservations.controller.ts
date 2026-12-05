import { Controller, Get } from '@nestjs/common';
import type { AuthUser } from '../auth/auth.types.js';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { Role } from '../users/role.enum.js';
import { ReservationsService } from './reservations.service.js';

/** The signed-in user's own reservation history: USER only (ADMIN → 403). */
@Controller('me/reservations')
@Roles([Role.USER])
export class MyReservationsController {
  constructor(private readonly reservations: ReservationsService) {}

  /** Every reserve / cancel by this user, deleted concerts included, newest first. */
  @Get()
  findMyHistory(@CurrentUser() user: AuthUser) {
    return this.reservations.findMyHistory(user.id);
  }
}
