import {
  Controller,
  Delete,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
} from '@nestjs/common';
import type { AuthUser } from '../auth/auth.types.js';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { Role } from '../users/role.enum.js';
import { ReservationsService } from './reservations.service.js';

/** The signed-in user's seat at a concert: USER only (ADMIN → 403). */
@Controller('concerts/:id/reservations')
@Roles([Role.USER])
export class ReservationsController {
  constructor(private readonly reservations: ReservationsService) {}

  /** 201 with the reservation; 400 bad id, 404 no concert, 409 reserved / full. */
  @Post()
  reserve(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseUUIDPipe) concertId: string,
  ) {
    return this.reservations.reserve(user.id, concertId);
  }

  /** 204; 400 bad id, 404 no active reservation. */
  @Delete()
  @HttpCode(HttpStatus.NO_CONTENT)
  cancel(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseUUIDPipe) concertId: string,
  ) {
    return this.reservations.cancel(user.id, concertId);
  }
}
