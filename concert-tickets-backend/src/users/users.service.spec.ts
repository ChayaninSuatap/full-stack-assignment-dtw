import { ConflictException } from '@nestjs/common';
import { QueryFailedError, type Repository } from 'typeorm';
import { Role } from './role.enum.js';
import type { User } from './user.entity.js';
import { UsersService } from './users.service.js';

const input = {
  email: 'user1@example.com',
  name: 'Sara Somchai',
  passwordHash: 'hash',
  role: Role.USER,
};

/** What the pg driver throws for a violated constraint. */
const dbError = (code: string) =>
  new QueryFailedError(
    'INSERT INTO "users" ...',
    [],
    Object.assign(new Error('db error'), { code }),
  );

describe('UsersService.create', () => {
  const repository = { create: vi.fn(), save: vi.fn() };
  const service = new UsersService(repository as unknown as Repository<User>);

  beforeEach(() => {
    vi.resetAllMocks();
    repository.create.mockImplementation((entity: object) => entity);
  });

  it('REG-01 saves the user and returns it without the password hash', async () => {
    const createdAt = new Date();
    repository.save.mockImplementation((entity: object) => ({
      ...entity,
      id: 'u1',
      createdAt,
      tokenVersion: 0,
    }));

    await expect(service.create(input)).resolves.toEqual({
      id: 'u1',
      email: input.email,
      name: input.name,
      role: Role.USER,
      createdAt,
    });
  });

  it('REG-07 a taken email (unique violation) → 409', async () => {
    repository.save.mockRejectedValue(dbError('23505'));

    await expect(service.create(input)).rejects.toThrow(
      new ConflictException('Email is already registered'),
    );
  });

  it('REG-07 any other database error is not turned into 409', async () => {
    const error = dbError('08006'); // connection failure
    repository.save.mockRejectedValue(error);

    await expect(service.create(input)).rejects.toBe(error);
  });
});
