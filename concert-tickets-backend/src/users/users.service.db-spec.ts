import { ConflictException } from '@nestjs/common';
import { QueryFailedError } from 'typeorm';
import { useTestDb } from '../../test/test-db.js';
import { Role } from './role.enum.js';
import { User } from './user.entity.js';
import { UsersService } from './users.service.js';

const input = {
  email: 'user1@example.com',
  name: 'Sara Somchai',
  passwordHash: 'hash',
  role: Role.USER,
};

describe('UsersService.create', () => {
  const db = useTestDb();
  let service: UsersService;

  beforeAll(() => {
    service = new UsersService(db.getRepository(User));
  });

  it('REG-01 saves the user and returns it without the password hash', async () => {
    await expect(service.create(input)).resolves.toEqual({
      id: expect.any(String),
      email: input.email,
      name: input.name,
      role: Role.USER,
      createdAt: expect.any(Date),
    });
    await expect(
      service.findByEmailWithPassword(input.email),
    ).resolves.toMatchObject({ passwordHash: 'hash', tokenVersion: 0 });
  });

  it('REG-06 a taken email (unique violation) → 409', async () => {
    await service.create(input);

    await expect(
      service.create({ ...input, name: 'Someone Else' }),
    ).rejects.toThrow(new ConflictException('Email is already registered'));
    await expect(db.getRepository(User).count()).resolves.toBe(1);
  });

  it('REG-06 any other database error is not turned into 409', async () => {
    // name is varchar(100): Postgres rejects it with 22001, not 23505
    await expect(
      service.create({ ...input, name: 'x'.repeat(101) }),
    ).rejects.toBeInstanceOf(QueryFailedError);
  });
});
