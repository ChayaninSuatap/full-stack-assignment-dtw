import { UnauthorizedException } from '@nestjs/common';
import type { Request, Response } from 'express';
import { testConfig } from '../../test/test-config.js';
import { Role } from '../users/role.enum.js';
import { AuthController } from './auth.controller.js';
import type { AuthService, LoginResult } from './auth.service.js';

const MINUTE = 60 * 1000;
const DAY = 24 * 60 * MINUTE;

const session: LoginResult = {
  accessToken: 'access.jwt',
  refreshToken: 'refresh.jwt',
  user: {
    id: 'u1',
    email: 'user1@example.com',
    name: 'Sara Somchai',
    role: Role.USER,
    createdAt: new Date(),
  },
};

const cookieOptions = { httpOnly: true, sameSite: 'lax', secure: false };

describe('AuthController', () => {
  const auth = {
    register: vi.fn(),
    login: vi.fn(),
    refresh: vi.fn(),
    revoke: vi.fn(),
  };
  const controller = new AuthController(
    auth as unknown as AuthService,
    testConfig,
  );
  const res = { cookie: vi.fn(), clearCookie: vi.fn() };
  const response = res as unknown as Response;
  const request = (cookies: Record<string, string>) =>
    ({ cookies }) as unknown as Request;

  beforeEach(() => {
    vi.resetAllMocks();
  });

  /** Both tokens set as httpOnly cookies that expire with their token. */
  const expectSessionCookies = () => {
    expect(res.cookie).toHaveBeenCalledWith('access_token', 'access.jwt', {
      ...cookieOptions,
      maxAge: 15 * MINUTE,
    });
    expect(res.cookie).toHaveBeenCalledWith('refresh_token', 'refresh.jwt', {
      ...cookieOptions,
      path: '/auth',
      maxAge: 7 * DAY,
    });
  };

  const expectCookiesCleared = () => {
    expect(res.clearCookie).toHaveBeenCalledWith('access_token', cookieOptions);
    expect(res.clearCookie).toHaveBeenCalledWith('refresh_token', {
      ...cookieOptions,
      path: '/auth',
    });
  };

  it('LOG-07 login sets both cookies; the body is only { user }', async () => {
    auth.login.mockResolvedValue(session);

    const body = await controller.login(
      { email: 'user1@example.com', password: 'User@1234' },
      response,
    );

    expect(body).toEqual({ user: session.user });
    expectSessionCookies();
  });

  it('REG-01 register signs the new user in the same way', async () => {
    auth.register.mockResolvedValue(session);

    const body = await controller.register(
      { name: 'Sara Somchai', email: 'user1@example.com', password: 'x' },
      response,
    );

    expect(body).toEqual({ user: session.user });
    expectSessionCookies();
  });

  it('SES-03 refresh reads the refresh cookie and sets new cookies', async () => {
    auth.refresh.mockResolvedValue(session);

    const body = await controller.refresh(
      request({ refresh_token: 'old.refresh' }),
      response,
    );

    expect(auth.refresh).toHaveBeenCalledWith('old.refresh');
    expect(body).toEqual({ user: session.user });
    expectSessionCookies();
  });

  it('SES-05 refresh that fails clears both cookies and answers 401', async () => {
    const error = new UnauthorizedException(
      'Session expired, please log in again',
    );
    auth.refresh.mockRejectedValue(error);

    await expect(controller.refresh(request({}), response)).rejects.toBe(error);
    expectCookiesCleared();
    expect(res.cookie).not.toHaveBeenCalled();
  });

  it('SES-06 logout revokes the refresh token and clears both cookies', async () => {
    await controller.logout(
      request({ refresh_token: 'refresh.jwt' }),
      response,
    );

    expect(auth.revoke).toHaveBeenCalledWith('refresh.jwt');
    expectCookiesCleared();
  });

  it('SES-08 logout without cookies still succeeds', async () => {
    await expect(
      controller.logout(request({}), response),
    ).resolves.toBeUndefined();
    expect(auth.revoke).toHaveBeenCalledWith(undefined);
    expectCookiesCleared();
  });
});
