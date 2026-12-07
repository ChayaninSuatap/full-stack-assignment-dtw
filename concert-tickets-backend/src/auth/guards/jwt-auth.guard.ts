import {
  type CanActivate,
  type ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { ACCESS_COOKIE } from '../auth.constants.js';
import type { AuthRequest, JwtPayload } from '../auth.types.js';
import { Public } from '../decorators/public.decorator.js';

/**
 * Global guard: every route needs a valid access token in the httpOnly
 * `access_token` cookie unless it is marked @Public(). Missing, invalid or
 * expired token → 401 (the frontend then renews it via POST /auth/refresh).
 */
@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly jwt: JwtService,
    private readonly reflector: Reflector,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride(Public, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) return true;

    const request = context.switchToHttp().getRequest<AuthRequest>();
    const token: string | undefined = request.cookies[ACCESS_COOKIE];
    if (!token) throw new UnauthorizedException('Not logged in');

    try {
      const { sub, email, role } =
        await this.jwt.verifyAsync<JwtPayload>(token);
      request.user = { id: sub, email, role };
      return true;
    } catch {
      throw new UnauthorizedException('Invalid or expired access token');
    }
  }
}
