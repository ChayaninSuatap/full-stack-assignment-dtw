/// <reference types="vite/client" />
import { existsSync } from 'node:fs';
import { DataSource, type MigrationInterface } from 'typeorm';
import { Concert } from '../src/concerts/concert.entity.js';
import { buildTypeOrmOptions } from '../src/database/typeorm.options.js';
import { ReservationLog } from '../src/reservations/reservation-log.entity.js';
import { Reservation } from '../src/reservations/reservation.entity.js';
import { User } from '../src/users/user.entity.js';

if (existsSync('.env')) process.loadEnvFile('.env');

const url = process.env.TEST_DATABASE_URL;
if (!url) throw new Error('TEST_DATABASE_URL is not set (see .env.example)');
// The tests wipe every table: never let them near a real database
if (!new URL(url).pathname.endsWith('_test')) {
  throw new Error('TEST_DATABASE_URL must name a *_test database');
}

const migrations = Object.values(
  import.meta.glob<Record<string, new () => MigrationInterface>>(
    '../src/database/migrations/*.ts',
    { eager: true },
  ),
).flatMap((module) => Object.values(module));

export const createTestDataSource = (): DataSource =>
  new DataSource({
    ...buildTypeOrmOptions(url),
    entities: [User, Concert, Reservation, ReservationLog],
    migrations,
  });

/**
 * Connects for one spec file and empties every table before each test.
 * Use the returned DataSource inside hooks / tests (it connects in beforeAll).
 */
export const useTestDb = (): DataSource => {
  const dataSource = createTestDataSource();

  beforeAll(() => dataSource.initialize());
  beforeEach(async () => {
    const tables = dataSource.entityMetadatas
      .map((entity) => `"${entity.tableName}"`)
      .join(', ');
    await dataSource.query(`TRUNCATE ${tables} CASCADE`);
  });
  afterAll(() => dataSource.destroy());

  return dataSource;
};
