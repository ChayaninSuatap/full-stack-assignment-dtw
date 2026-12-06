import type { ConfigService } from '@nestjs/config';
import type { Env } from '../src/config/env.schema.js';

/** The env the unit tests run with. */
export const testEnv = {
  JWT_SECRET: 'test-access-secret-with-at-least-32-chars',
  JWT_EXPIRES_IN: '15m',
  JWT_REFRESH_SECRET: 'test-refresh-secret-with-at-least-32-chars',
  JWT_REFRESH_EXPIRES_IN: '7d',
  COOKIE_SECURE: false,
} satisfies Partial<Env>;

/** A ConfigService that reads `testEnv`. */
export const testConfig = {
  get: (key: keyof typeof testEnv) => testEnv[key],
} as unknown as ConfigService<Env, true>;
