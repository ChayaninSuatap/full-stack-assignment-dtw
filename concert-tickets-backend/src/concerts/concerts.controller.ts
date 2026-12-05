import { Controller, Get } from '@nestjs/common';
import type { AuthUser } from '../auth/auth.types.js';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import { ConcertsService } from './concerts.service.js';

/** Concert discovery: any signed-in user (ADMIN and USER). */
@Controller('concerts')
export class ConcertsController {
  constructor(private readonly concerts: ConcertsService) {}

  /** Every concert that is not deleted, full ones included, newest first. */
  @Get()
  findAll(@CurrentUser() user: AuthUser) {
    return this.concerts.findAll(user.id);
  }
}
