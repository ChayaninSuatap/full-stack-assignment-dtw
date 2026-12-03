import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { DataSource } from 'typeorm';
import { buildTypeOrmOptions } from './typeorm.options.js';

// Entry point for the TypeORM CLI (`npm run migration:*`), run against dist/.
// Outside Docker, read DATABASE_URL from .env like the app does.
if (existsSync('.env')) process.loadEnvFile('.env');

const url = process.env.DATABASE_URL;
if (!url) throw new Error('DATABASE_URL is not set');

export default new DataSource({
  ...buildTypeOrmOptions(url),
  entities: [join(import.meta.dirname, '..', '**', '*.entity.js')],
});
