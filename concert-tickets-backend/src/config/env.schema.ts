import type ms from 'ms';
import { z } from 'zod';

/** A lifetime that `ms` and jsonwebtoken read: a number with a unit, e.g. `15m`, `7d`. */
const duration = z.custom<ms.StringValue>(
  (value) => typeof value === 'string' && /^\d+[smhd]$/.test(value),
  'Use a number with a unit: s, m, h or d (e.g. 15m, 7d)',
);

/** Validated at boot by ConfigModule: a missing or invalid variable stops the app. */
export const envSchema = z
  .object({
    NODE_ENV: z
      .enum(['development', 'production', 'test'])
      .default('development'),
    PORT: z.coerce.number().int().positive().default(3001),
    DATABASE_URL: z.string().min(1),
    /** HS256 key for access tokens: at least 32 characters (e.g. `openssl rand -hex 32`). */
    JWT_SECRET: z.string().min(32),
    /** Access token lifetime: keep it short (`15m`); the refresh token renews it. */
    JWT_EXPIRES_IN: duration.default('15m'),
    /** HS256 key for refresh tokens: a different random string, at least 32 characters. */
    JWT_REFRESH_SECRET: z.string().min(32),
    /** Refresh token lifetime: how long a session lasts without activity. */
    JWT_REFRESH_EXPIRES_IN: duration.default('7d'),
    /** Send the auth cookies only over HTTPS. Must be true in production (checked below). */
    COOKIE_SECURE: z.stringbool().default(false),
    /** Comma-separated list of origins allowed by CORS. */
    CORS_ORIGIN: z.string().min(1).default('http://localhost:3000'),
  })
  .refine((env) => env.JWT_REFRESH_SECRET !== env.JWT_SECRET, {
    message: 'JWT_REFRESH_SECRET must differ from JWT_SECRET',
    path: ['JWT_REFRESH_SECRET'],
  })
  .refine((env) => env.NODE_ENV !== 'production' || env.COOKIE_SECURE, {
    message: 'COOKIE_SECURE must be true in production',
    path: ['COOKIE_SECURE'],
  });

export type Env = z.infer<typeof envSchema>;
