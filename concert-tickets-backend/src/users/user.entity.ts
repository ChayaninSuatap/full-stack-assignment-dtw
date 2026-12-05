import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';
import { Role } from './role.enum.js';

@Entity('users')
@Unique('UQ_users_email', ['email'])
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  /** Stored lower-cased (normalised by the auth schemas). */
  @Column({ type: 'varchar', length: 255 })
  email: string;

  /** Never selected by default: load it explicitly for sign-in only. */
  @Column({
    name: 'password_hash',
    type: 'varchar',
    length: 100,
    select: false,
  })
  passwordHash: string;

  @Column({ type: 'varchar', length: 100 })
  name: string;

  @Column({
    type: 'enum',
    enum: Role,
    enumName: 'user_role',
    default: Role.USER,
  })
  role: Role;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  /**
   * Copied into every refresh token. Logout bumps it, so all refresh tokens
   * issued before stop working. Never selected by default.
   */
  @Column({ name: 'token_version', type: 'integer', default: 0, select: false })
  tokenVersion: number;
}

/** What the API returns for a user: no password hash. */
export type PublicUser = Pick<
  User,
  'id' | 'email' | 'name' | 'role' | 'createdAt'
>;

export const toPublicUser = (user: User): PublicUser => {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    createdAt: user.createdAt,
  };
};
