import { Reflector } from '@nestjs/core';

/** Skips JwtAuthGuard (every other route needs a valid token). */
export const Public = Reflector.createDecorator<boolean>({
  transform: () => true,
});
