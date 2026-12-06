import { randomUUID } from 'node:crypto';
import type { DataSource } from 'typeorm';
import { Concert } from '../src/concerts/concert.entity.js';
import { Role } from '../src/users/role.enum.js';
import { User } from '../src/users/user.entity.js';

/** Inserts a USER with a unique email. */
export const createUser = (
  dataSource: DataSource,
  overrides: Partial<User> = {},
): Promise<User> =>
  dataSource.getRepository(User).save({
    email: `${randomUUID()}@example.com`,
    name: 'Test User',
    passwordHash: 'hash',
    role: Role.USER,
    ...overrides,
  });

/** Inserts a 100-seat concert. */
export const createConcert = (
  dataSource: DataSource,
  overrides: Partial<Concert> = {},
): Promise<Concert> =>
  dataSource.getRepository(Concert).save({
    name: 'Bangkok Jazz Night',
    description: 'Smooth jazz by the river.',
    totalSeats: 100,
    ...overrides,
  });
