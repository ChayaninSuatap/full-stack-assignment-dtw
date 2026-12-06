import { ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { httpContext, type Route, routes } from '../../../test/routes.js';
import { ConcertsController } from '../../concerts/concerts.controller.js';
import { Role } from '../../users/role.enum.js';
import { RolesGuard } from './roles.guard.js';

const FORBIDDEN = new ForbiddenException(
  'You do not have permission to access this resource',
);

/** Every endpoint called by every role, with whether the role may call it. */
const cases = routes.flatMap((route) =>
  [Role.USER, Role.ADMIN].map((role) => ({
    ...route,
    role,
    allowed: route.roles.includes(role),
  })),
);

describe('RolesGuard', () => {
  const guard = new RolesGuard(new Reflector());

  const callAs = (role: Role, route: Pick<Route, 'controller' | 'handler'>) =>
    guard.canActivate(
      httpContext(route, { user: { id: 'u1', email: 'a@example.com', role } }),
    );

  it.each(cases.filter((c) => c.allowed))(
    'GRD-01 $role → $name is allowed',
    (route) => {
      expect(callAs(route.role, route)).toBe(true);
    },
  );

  it.each(cases.filter((c) => !c.allowed))(
    'GRD-01 $role → $name is 403',
    (route) => {
      expect(() => callAs(route.role, route)).toThrow(FORBIDDEN);
    },
  );

  it.each([Role.USER, Role.ADMIN])(
    'GRD-05 a route without @Roles lets %s in',
    (role) => {
      const route = {
        controller: ConcertsController,
        handler: ConcertsController.prototype.findAll,
      };
      expect(callAs(role, route)).toBe(true);
    },
  );
});
