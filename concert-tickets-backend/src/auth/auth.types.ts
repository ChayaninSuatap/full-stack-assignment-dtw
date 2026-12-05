import type { Request } from 'express';
import type { Role } from '../users/role.enum.js';

/** Claims inside the access token. `role` is required by the assignment. */
export interface JwtPayload {
  sub: string;
  email: string;
  role: Role;
}

/** Claims inside the refresh token (signed with JWT_REFRESH_SECRET). */
export interface RefreshPayload {
  sub: string;
  /** users.token_version when it was issued; logout bumps it. */
  ver: number;
}

/** The signed-in user, set on the request by JwtAuthGuard. */
export interface AuthUser {
  id: string;
  email: string;
  role: Role;
}

export type AuthRequest = Request & { user?: AuthUser };
