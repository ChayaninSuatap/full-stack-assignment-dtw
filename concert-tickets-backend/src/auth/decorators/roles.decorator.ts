import { Reflector } from '@nestjs/core';
import type { Role } from '../../users/role.enum.js';

/** Only these roles may call the route, e.g. `@Roles([Role.ADMIN])` (checked by RolesGuard → 403). */
export const Roles = Reflector.createDecorator<Role[]>();
