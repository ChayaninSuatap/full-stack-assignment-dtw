import { UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { httpContext, type Route, routes } from '../../../test/routes.js';
import { testEnv } from '../../../test/test-config.js';
import { ConcertsController } from '../../concerts/concerts.controller.js';
import { Role } from '../../users/role.enum.js';
import type { AuthRequest } from '../auth.types.js';
import { JwtAuthGuard } from './jwt-auth.guard.js';

const payload = { sub: 'u1', email: 'user1@example.com', role: Role.USER };

/** A route that needs a token. */
const concerts = {
  controller: ConcertsController,
  handler: ConcertsController.prototype.findAll,
};

describe('JwtAuthGuard', () => {
  const jwt = new JwtService({
    secret: testEnv.JWT_SECRET,
    signOptions: { expiresIn: testEnv.JWT_EXPIRES_IN },
  });
  const guard = new JwtAuthGuard(jwt, new Reflector());

  /** Calls the protected route with these cookies. */
  const callWith = (cookies: Record<string, string>) => {
    const request: Partial<AuthRequest> = { cookies };
    return {
      request,
      result: guard.canActivate(httpContext(concerts, request)),
    };
  };

  const asGuest = (route: Route) =>
    guard.canActivate(httpContext(route, { cookies: {} }));

  it.each(routes.filter((route) => route.isPublic))(
    'GRD-01 guest → $name is allowed',
    async (route) => {
      await expect(asGuest(route)).resolves.toBe(true);
    },
  );

  it.each(routes.filter((route) => !route.isPublic))(
    'GRD-01 guest → $name is 401',
    async (route) => {
      await expect(asGuest(route)).rejects.toThrow(UnauthorizedException);
    },
  );

  it('GRD-02 no cookie → 401 "Not logged in"', async () => {
    await expect(callWith({}).result).rejects.toThrow(
      new UnauthorizedException('Not logged in'),
    );
  });

  it('GRD-03 an edited token → 401', async () => {
    const token = await jwt.signAsync(payload);
    const [header, , signature] = token.split('.');
    const forged = Buffer.from(
      JSON.stringify({ ...payload, role: Role.ADMIN }),
    ).toString('base64url');

    await expect(
      callWith({ access_token: `${header}.${forged}.${signature}` }).result,
    ).rejects.toThrow(
      new UnauthorizedException('Invalid or expired access token'),
    );
  });

  it('GRD-04 a token signed with another secret → 401', async () => {
    const token = await jwt.signAsync(
      { ...payload, role: Role.ADMIN },
      { secret: 'someone-elses-secret-with-at-least-32-chars' },
    );

    await expect(callWith({ access_token: token }).result).rejects.toThrow(
      new UnauthorizedException('Invalid or expired access token'),
    );
  });

  it('GRD-06 an expired token → 401', async () => {
    const token = await jwt.signAsync(payload, { expiresIn: -60 });

    await expect(callWith({ access_token: token }).result).rejects.toThrow(
      new UnauthorizedException('Invalid or expired access token'),
    );
  });

  it('GRD-07 a valid token lets the request in as that user', async () => {
    const { request, result } = callWith({
      access_token: await jwt.signAsync(payload),
    });

    await expect(result).resolves.toBe(true);
    expect(request.user).toEqual({
      id: payload.sub,
      email: payload.email,
      role: payload.role,
    });
  });
});
