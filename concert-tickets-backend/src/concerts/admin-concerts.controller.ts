import {
  Body,
  Controller,
  Delete,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
} from '@nestjs/common';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { Role } from '../users/role.enum.js';
import { type CreateConcertDto, createConcertSchema } from './concerts.dto.js';
import { ConcertsService } from './concerts.service.js';

/** Concert management: ADMIN only (USER → 403). */
@Controller('admin/concerts')
@Roles([Role.ADMIN])
export class AdminConcertsController {
  constructor(private readonly concerts: ConcertsService) {}

  /** 201 with the new concert; 400 on an invalid body. */
  @Post()
  create(@Body({ schema: createConcertSchema }) body: CreateConcertDto) {
    return this.concerts.create(body);
  }

  /** 204; 400 bad id, 404 missing or already deleted. */
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  delete(@Param('id', ParseUUIDPipe) id: string) {
    return this.concerts.delete(id);
  }
}
