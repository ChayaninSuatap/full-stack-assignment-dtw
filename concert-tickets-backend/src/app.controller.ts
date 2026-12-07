import { Controller, Get } from '@nestjs/common';
import { Public } from './auth/decorators/public.decorator.js';

@Controller()
export class AppController {
  /** Liveness check (public): 200 `{ status: 'ok' }` while the API is up. */
  @Public()
  @Get('health')
  health() {
    return { status: 'ok' };
  }
}
