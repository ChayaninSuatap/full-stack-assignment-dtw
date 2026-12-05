import { ConflictException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { QueryFailedError, Repository } from 'typeorm';
import { Role } from './role.enum.js';
import { type PublicUser, toPublicUser, User } from './user.entity.js';

const UNIQUE_VIOLATION = '23505';

export interface CreateUserInput {
  email: string;
  name: string;
  passwordHash: string;
  role: Role;
}

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User) private readonly users: Repository<User>,
  ) {}

  /** Inserts the user; a taken email (unique constraint) becomes 409. */
  async create(input: CreateUserInput): Promise<PublicUser> {
    try {
      const user = await this.users.save(this.users.create(input));
      return toPublicUser(user);
    } catch (error) {
      if (
        error instanceof QueryFailedError &&
        (error.driverError as { code?: string }).code === UNIQUE_VIOLATION
      ) {
        throw new ConflictException('Email is already registered');
      }
      throw error;
    }
  }

  /** For sign-in only: the one query that loads the password hash (and token version). */
  findByEmailWithPassword(email: string): Promise<User | null> {
    return this.users
      .createQueryBuilder('user')
      .addSelect(['user.passwordHash', 'user.tokenVersion'])
      .where('user.email = :email', { email })
      .getOne();
  }

  /** For refresh / logout: the user plus the token version to compare against. */
  findByIdWithTokenVersion(id: string): Promise<User | null> {
    return this.users
      .createQueryBuilder('user')
      .addSelect('user.tokenVersion')
      .where('user.id = :id', { id })
      .getOne();
  }

  /** Revokes every refresh token issued so far: they carry the old version. */
  async bumpTokenVersion(id: string): Promise<void> {
    await this.users.increment({ id }, 'tokenVersion', 1);
  }

  async findById(id: string): Promise<PublicUser | null> {
    const user = await this.users.findOneBy({ id });
    return user ? toPublicUser(user) : null;
  }
}
