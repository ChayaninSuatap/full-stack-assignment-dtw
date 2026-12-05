import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import bcrypt from 'bcryptjs';
import type { Env } from '../config/env.schema.js';
import { Role } from '../users/role.enum.js';
import { type PublicUser, toPublicUser } from '../users/user.entity.js';
import { UsersService } from '../users/users.service.js';
import type { LoginDto, RegisterDto } from './auth.dto.js';
import type { JwtPayload, RefreshPayload } from './auth.types.js';

const BCRYPT_ROUNDS = 10;

// Compared against when the email is unknown, so a missing account takes as
// long as a wrong password and the timing doesn't reveal registered emails.
const DUMMY_HASH = bcrypt.hashSync('timing-safe-dummy-password', BCRYPT_ROUNDS);

/** A new session: both tokens (set as cookies) and the user (the response body). */
export interface LoginResult {
  accessToken: string;
  refreshToken: string;
  user: PublicUser;
}

/**
 * Access token: short-lived JWT (JWT_SECRET, JWT_EXPIRES_IN) checked by
 * JwtAuthGuard on every request. Refresh token: long-lived JWT with its own
 * secret (JWT_REFRESH_SECRET) that only POST /auth/refresh accepts. It carries
 * users.token_version; logout bumps the version, which revokes all of them.
 */
@Injectable()
export class AuthService {
  private readonly refreshSecret: string;
  private readonly refreshExpiresIn: Env['JWT_REFRESH_EXPIRES_IN'];

  constructor(
    private readonly users: UsersService,
    private readonly jwt: JwtService,
    config: ConfigService<Env, true>,
  ) {
    this.refreshSecret = config.get('JWT_REFRESH_SECRET', { infer: true });
    this.refreshExpiresIn = config.get('JWT_REFRESH_EXPIRES_IN', {
      infer: true,
    });
  }

  /** Public sign-up always creates a USER (admins come from the seed), then signs it in. */
  async register(dto: RegisterDto): Promise<LoginResult> {
    const user = await this.users.create({
      email: dto.email,
      name: dto.name,
      passwordHash: await bcrypt.hash(dto.password, BCRYPT_ROUNDS),
      role: Role.USER,
    });
    return this.issue(user, 0); // a new row starts at token_version 0
  }

  async login(dto: LoginDto): Promise<LoginResult> {
    const found = await this.users.findByEmailWithPassword(dto.email);
    const valid = await bcrypt.compare(
      dto.password,
      found?.passwordHash ?? DUMMY_HASH,
    );
    if (!found || !valid) {
      throw new UnauthorizedException('Invalid email or password');
    }

    return this.issue(toPublicUser(found), found.tokenVersion);
  }

  /**
   * สร้างทั้ง access token และ refresh token ใหม่จาก refresh token
   * โดย refresh token ต้องเป็น version ล่าสุด
   */
  async refresh(refreshToken: string | undefined): Promise<LoginResult> {
    const payload = await this.verifyRefresh(refreshToken);
    const user =
      payload && (await this.users.findByIdWithTokenVersion(payload.sub));
    if (!payload || !user || user.tokenVersion !== payload.ver) {
      throw new UnauthorizedException('Session expired, please log in again');
    }
    return this.issue(toPublicUser(user), user.tokenVersion);
  }

  /**
   * increase token version
   */
  async revoke(refreshToken: string | undefined): Promise<void> {
    const payload = await this.verifyRefresh(refreshToken);
    if (!payload) return;
    const user = await this.users.findByIdWithTokenVersion(payload.sub);
    if (user && user.tokenVersion === payload.ver) {
      await this.users.bumpTokenVersion(user.id);
    }
  }

  /** The refresh token's claims, or null if it is missing, invalid or expired. */
  private async verifyRefresh(
    token: string | undefined,
  ): Promise<RefreshPayload | null> {
    if (!token) return null;
    return this.jwt
      .verifyAsync<RefreshPayload>(token, { secret: this.refreshSecret })
      .catch(() => null);
  }

  private async issue(
    user: PublicUser,
    tokenVersion: number,
  ): Promise<LoginResult> {
    const access: JwtPayload = {
      sub: user.id,
      email: user.email,
      role: user.role,
    };
    const refresh: RefreshPayload = { sub: user.id, ver: tokenVersion };
    const [accessToken, refreshToken] = await Promise.all([
      this.jwt.signAsync(access),
      this.jwt.signAsync(refresh, {
        secret: this.refreshSecret,
        expiresIn: this.refreshExpiresIn,
      }),
    ]);
    return { accessToken, refreshToken, user };
  }

  async me(userId: string): Promise<PublicUser> {
    const user = await this.users.findById(userId);
    if (!user) throw new UnauthorizedException('User no longer exists');
    return user;
  }
}
