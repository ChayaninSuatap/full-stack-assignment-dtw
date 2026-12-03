import { join } from 'node:path';
import type { DataSourceOptions } from 'typeorm';

/**
 * Options shared by the Nest app and the TypeORM CLI (data-source.ts).
 * Schema changes go through migrations only: never `synchronize`.
 */
export function buildTypeOrmOptions(url: string): DataSourceOptions {
  return {
    type: 'postgres',
    url,
    synchronize: false,
    // Compiled migrations (dist/database/migrations/*.js)
    migrations: [join(import.meta.dirname, 'migrations', '*.js')],
  };
}
