import { UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import bcrypt from 'bcryptjs';
import { testConfig, testEnv } from '../../test/test-config.js';
import { Role } from '../users/role.enum.js';
import type { PublicUser, User } from '../users/user.entity.js';
import type { UsersService } from '../users/users.service.js';
import { AuthService } from './auth.service.js';
import type { JwtPayload, RefreshPayload } from './auth.types.js';

const PASSWORD = 'User@1234';
const PASSWORD_HASH = bcrypt.hashSync(PASSWORD, 4); // low cost: fast tests

const user: PublicUser = {
  id: '6f1c2a52-7d0e-4c1b-9a51-2b8f3c4d5e6f',
  email: 'user1@example.com',
  name: 'Sara Somchai',
  role: Role.USER,
  createdAt: new Date('2026-01-01T00:00:00Z'),
};

/** The users row as the sign-in queries load it (hash + token version). */
const row = (overrides: Partial<User> = {}): User => ({
  ...user,
  passwordHash: PASSWORD_HASH,
  tokenVersion: 0,
  ...overrides,
});

const SESSION_EXPIRED = new UnauthorizedException(
  'Session expired, please log in again',
);

describe('AuthService', () => {
  const users = {
    create: vi.fn(),
    findByEmailWithPassword: vi.fn(),
    findByIdWithTokenVersion: vi.fn(),
    bumpTokenVersion: vi.fn(),
    findById: vi.fn(),
  };
  const jwt = new JwtService({
    secret: testEnv.JWT_SECRET,
    signOptions: { expiresIn: testEnv.JWT_EXPIRES_IN },
  });
  const service = new AuthService(
    users as unknown as UsersService,
    jwt,
    testConfig,
  );

  const verifyAccess = (token: string) => jwt.verifyAsync<JwtPayload>(token);
  const verifyRefresh = (token: string) =>
    jwt.verifyAsync<RefreshPayload>(token, {
      secret: testEnv.JWT_REFRESH_SECRET,
    });

  /** A refresh token as logout / refresh receive it, signed by the test. */
  const refreshToken = (payload: object) =>
    jwt.signAsync(payload, { secret: testEnv.JWT_REFRESH_SECRET });

  beforeEach(() => {
    vi.resetAllMocks();
  });

  describe('register', () => {
    const dto = { name: user.name, email: user.email, password: PASSWORD };

    it('REG-01 creates a USER with a hashed password and signs it in', async () => {
      users.create.mockResolvedValue(user);

      const result = await service.register(dto);

      const [input] = users.create.mock.calls[0] as [
        { passwordHash: string; role: Role },
      ];
      expect(input).toMatchObject({
        email: user.email,
        name: user.name,
        role: Role.USER,
      });
      expect(input.passwordHash).not.toBe(PASSWORD);
      expect(await bcrypt.compare(PASSWORD, input.passwordHash)).toBe(true);
      expect(result.user).toEqual(user);
      expect(await verifyAccess(result.accessToken)).toMatchObject({
        sub: user.id,
        role: Role.USER,
      });
      expect(await verifyRefresh(result.refreshToken)).toMatchObject({
        sub: user.id,
        ver: 0,
      });
    });
  });

  describe('login', () => {
    it('LOG-01 signs in with the right password and returns no secrets', async () => {
      users.findByEmailWithPassword.mockResolvedValue(row());

      const result = await service.login({
        email: user.email,
        password: PASSWORD,
      });

      expect(users.findByEmailWithPassword).toHaveBeenCalledWith(user.email);
      expect(result.user).toEqual(user); // no passwordHash, no tokenVersion
    });

    it.each([Role.USER, Role.ADMIN])(
      'LOG-08 access token carries sub, email and role (%s)',
      async (role) => {
        users.findByEmailWithPassword.mockResolvedValue(row({ role }));

        const { accessToken } = await service.login({
          email: user.email,
          password: PASSWORD,
        });

        expect(await verifyAccess(accessToken)).toMatchObject({
          sub: user.id,
          email: user.email,
          role,
        });
      },
    );

    it('LOG-03 wrong password → 401 "Invalid email or password"', async () => {
      users.findByEmailWithPassword.mockResolvedValue(row());

      await expect(
        service.login({ email: user.email, password: 'Wrong@1234' }),
      ).rejects.toThrow(new UnauthorizedException('Invalid email or password'));
    });

    it('LOG-04 unknown email → the same 401 as a wrong password', async () => {
      users.findByEmailWithPassword.mockResolvedValue(null);

      await expect(
        service.login({ email: 'nobody@example.com', password: PASSWORD }),
      ).rejects.toThrow(new UnauthorizedException('Invalid email or password'));
    });
  });

  describe('refresh', () => {
    it('SES-03 a current refresh token gets a new pair of tokens', async () => {
      users.findByIdWithTokenVersion.mockResolvedValue(
        row({ tokenVersion: 2 }),
      );

      const result = await service.refresh(
        await refreshToken({ sub: user.id, ver: 2 }),
      );

      expect(result.user).toEqual(user);
      expect(await verifyAccess(result.accessToken)).toMatchObject({
        sub: user.id,
        role: user.role,
      });
      expect(await verifyRefresh(result.refreshToken)).toMatchObject({
        sub: user.id,
        ver: 2,
      });
    });

    it('SES-05 no refresh token → 401', async () => {
      await expect(service.refresh(undefined)).rejects.toThrow(SESSION_EXPIRED);
    });

    it('SES-07 a token from before logout (old version) → 401', async () => {
      users.findByIdWithTokenVersion.mockResolvedValue(
        row({ tokenVersion: 1 }),
      );

      await expect(
        service.refresh(await refreshToken({ sub: user.id, ver: 0 })),
      ).rejects.toThrow(SESSION_EXPIRED);
    });

    it('SES-13 an expired refresh token → 401', async () => {
      const expired = await jwt.signAsync(
        { sub: user.id, ver: 0 },
        { secret: testEnv.JWT_REFRESH_SECRET, expiresIn: -60 }, // a minute ago
      );

      await expect(service.refresh(expired)).rejects.toThrow(SESSION_EXPIRED);
      expect(users.findByIdWithTokenVersion).not.toHaveBeenCalled();
    });

    it('SES-14 a token signed with another secret (the access token) → 401', async () => {
      const accessToken = await jwt.signAsync({ sub: user.id, ver: 0 });

      await expect(service.refresh(accessToken)).rejects.toThrow(
        SESSION_EXPIRED,
      );
    });

    it('SES-15 the user no longer exists → 401', async () => {
      users.findByIdWithTokenVersion.mockResolvedValue(null);

      await expect(
        service.refresh(await refreshToken({ sub: user.id, ver: 0 })),
      ).rejects.toThrow(SESSION_EXPIRED);
    });
  });

  describe('revoke (logout)', () => {
    it('SES-06 bumps the token version of a current token', async () => {
      users.findByIdWithTokenVersion.mockResolvedValue(
        row({ tokenVersion: 3 }),
      );

      await service.revoke(await refreshToken({ sub: user.id, ver: 3 }));

      expect(users.bumpTokenVersion).toHaveBeenCalledWith(user.id);
    });

    it('SES-08 no refresh token → nothing to revoke', async () => {
      await service.revoke(undefined);

      expect(users.bumpTokenVersion).not.toHaveBeenCalled();
    });

    it('SES-07 an already revoked token bumps nothing', async () => {
      users.findByIdWithTokenVersion.mockResolvedValue(
        row({ tokenVersion: 1 }),
      );

      await service.revoke(await refreshToken({ sub: user.id, ver: 0 }));

      expect(users.bumpTokenVersion).not.toHaveBeenCalled();
    });

    it('SES-14 an invalid token bumps nothing', async () => {
      await service.revoke('not-a-jwt');

      expect(users.findByIdWithTokenVersion).not.toHaveBeenCalled();
      expect(users.bumpTokenVersion).not.toHaveBeenCalled();
    });
  });

  describe('me', () => {
    it('SES-01 returns the signed-in user', async () => {
      users.findById.mockResolvedValue(user);

      await expect(service.me(user.id)).resolves.toEqual(user);
    });

    it('SES-15 the user no longer exists → 401', async () => {
      users.findById.mockResolvedValue(null);

      await expect(service.me(user.id)).rejects.toThrow(
        new UnauthorizedException('User no longer exists'),
      );
    });
  });
});
