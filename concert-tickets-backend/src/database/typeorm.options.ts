import { join } from 'node:path';
import type { DataSourceOptions } from 'typeorm';

/**
 * Options shared by the Nest app and the TypeORM CLI (data-source.ts).
 * Schema changes go through migrations only: never `synchronize`.
 */
export const buildTypeOrmOptions = (url: string): DataSourceOptions => {
  return {
    type: 'postgres',
    url,
    synchronize: false,
    // uuid defaults use gen_random_uuid() (built into Postgres 13+)
    uuidExtension: 'pgcrypto',
    // Compiled migrations (dist/database/migrations/*.js)
    migrations: [join(import.meta.dirname, 'migrations', '*.js')],
  };
};
