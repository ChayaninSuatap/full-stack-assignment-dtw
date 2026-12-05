import { Controller, Get } from '@nestjs/common';
import { ConcertsService } from './concerts.service.js';

/** Concert discovery: any signed-in user (ADMIN and USER). */
@Controller('concerts')
export class ConcertsController {
  constructor(private readonly concerts: ConcertsService) {}

  /** Every concert that is not deleted, full ones included, newest first. */
  @Get()
  findAll() {
    return this.concerts.findAll();
  }
}
