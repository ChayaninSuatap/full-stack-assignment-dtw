import type { ExecutionContext, Type } from '@nestjs/common';
import { AppController } from '../src/app.controller.js';
import { AuthController } from '../src/auth/auth.controller.js';
import type { AuthRequest } from '../src/auth/auth.types.js';
import { AdminConcertsController } from '../src/concerts/admin-concerts.controller.js';
import { ConcertsController } from '../src/concerts/concerts.controller.js';
import { AdminReservationsController } from '../src/reservations/admin-reservations.controller.js';
import { AdminStatsController } from '../src/reservations/admin-stats.controller.js';
import { MyReservationsController } from '../src/reservations/my-reservations.controller.js';
import { ReservationsController } from '../src/reservations/reservations.controller.js';
import { Role } from '../src/users/role.enum.js';

export interface Route {
  name: string;
  controller: Type;
  handler: (...args: any[]) => unknown;
  /** Guests may call it (no token needed). */
  isPublic: boolean;
  /** Signed-in roles that may call it. */
  roles: Role[];
}

const ANY = [Role.USER, Role.ADMIN];

/** Every endpoint and who may call it: the role table in test-cases.md §6. */
export const routes: Route[] = [
  {
    name: 'POST /auth/register',
    controller: AuthController,
    handler: AuthController.prototype.register,
    isPublic: true,
    roles: ANY,
  },
  {
    name: 'POST /auth/login',
    controller: AuthController,
    handler: AuthController.prototype.login,
    isPublic: true,
    roles: ANY,
  },
  {
    name: 'POST /auth/refresh',
    controller: AuthController,
    handler: AuthController.prototype.refresh,
    isPublic: true,
    roles: ANY,
  },
  {
    name: 'POST /auth/logout',
    controller: AuthController,
    handler: AuthController.prototype.logout,
    isPublic: true,
    roles: ANY,
  },
  {
    name: 'GET /health',
    controller: AppController,
    handler: AppController.prototype.health,
    isPublic: true,
    roles: ANY,
  },
  {
    name: 'GET /auth/me',
    controller: AuthController,
    handler: AuthController.prototype.me,
    isPublic: false,
    roles: ANY,
  },
  {
    name: 'GET /concerts',
    controller: ConcertsController,
    handler: ConcertsController.prototype.findAll,
    isPublic: false,
    roles: ANY,
  },
  {
    name: 'POST /concerts/:id/reservations',
    controller: ReservationsController,
    handler: ReservationsController.prototype.reserve,
    isPublic: false,
    roles: [Role.USER],
  },
  {
    name: 'DELETE /concerts/:id/reservations',
    controller: ReservationsController,
    handler: ReservationsController.prototype.cancel,
    isPublic: false,
    roles: [Role.USER],
  },
  {
    name: 'GET /me/reservations',
    controller: MyReservationsController,
    handler: MyReservationsController.prototype.findMyHistory,
    isPublic: false,
    roles: [Role.USER],
  },
  {
    name: 'POST /admin/concerts',
    controller: AdminConcertsController,
    handler: AdminConcertsController.prototype.create,
    isPublic: false,
    roles: [Role.ADMIN],
  },
  {
    name: 'DELETE /admin/concerts/:id',
    controller: AdminConcertsController,
    handler: AdminConcertsController.prototype.delete,
    isPublic: false,
    roles: [Role.ADMIN],
  },
  {
    name: 'GET /admin/reservations',
    controller: AdminReservationsController,
    handler: AdminReservationsController.prototype.findAllHistory,
    isPublic: false,
    roles: [Role.ADMIN],
  },
  {
    name: 'GET /admin/stats',
    controller: AdminStatsController,
    handler: AdminStatsController.prototype.getStats,
    isPublic: false,
    roles: [Role.ADMIN],
  },
];

/** What a guard sees for a request to `route`. */
export const httpContext = (
  route: Pick<Route, 'controller' | 'handler'>,
  request: Partial<AuthRequest>,
): ExecutionContext =>
  ({
    getClass: () => route.controller,
    getHandler: () => route.handler,
    switchToHttp: () => ({ getRequest: () => request }),
  }) as unknown as ExecutionContext;
