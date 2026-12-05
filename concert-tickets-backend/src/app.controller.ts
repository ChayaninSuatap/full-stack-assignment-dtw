import { Controller, Get } from '@nestjs/common';
import { Public } from './auth/decorators/public.decorator.js';

@Controller()
export class AppController {
  /** Liveness check (used by Docker later). */
  @Public()
  @Get('health')
  health() {
    return { status: 'ok' };
  }
}
