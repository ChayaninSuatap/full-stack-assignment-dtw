import {
  Body,
  Controller,
  Get,
  HttpCode,
  Post,
  Req,
  Res,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { CookieOptions, Request, Response } from 'express';
import ms from 'ms';
import type { Env } from '../config/env.schema.js';
import {
  ACCESS_COOKIE,
  REFRESH_COOKIE,
  REFRESH_COOKIE_PATH,
} from './auth.constants.js';
import {
  type LoginDto,
  loginSchema,
  type RegisterDto,
  registerSchema,
} from './auth.dto.js';
import { AuthService, type LoginResult } from './auth.service.js';
import type { AuthUser } from './auth.types.js';
import { CurrentUser } from './decorators/current-user.decorator.js';
import { Public } from './decorators/public.decorator.js';

/**
 * Tokens never go in a response body: login, register and refresh set them as
 * httpOnly cookies (access token + refresh token), logout clears them.
 */
@Controller('auth')
export class AuthController {
  private readonly cookieOption: CookieOptions;
  private readonly accessMaxAge: number;
  private readonly refreshMaxAge: number;

  constructor(
    private readonly auth: AuthService,
    config: ConfigService<Env, true>,
  ) {
    this.cookieOption = {
      httpOnly: true, // not readable from JavaScript
      sameSite: 'lax', // not sent on cross-site POSTs (CSRF)
      secure: config.get('COOKIE_SECURE', { infer: true }),
    };
    // Each cookie expires with its token
    this.accessMaxAge = ms(config.get('JWT_EXPIRES_IN', { infer: true }));
    this.refreshMaxAge = ms(
      config.get('JWT_REFRESH_EXPIRES_IN', { infer: true }),
    );
  }

  /** Creates a USER account and signs it in. 409 if the email is taken. */
  @Public()
  @Post('register')
  async register(
    @Body({ schema: registerSchema }) body: RegisterDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    return this.signIn(res, await this.auth.register(body));
  }

  /** Sets the auth cookies and returns `{ user }`. 401 on wrong email or password. */
  @Public()
  @Post('login')
  @HttpCode(200)
  async login(
    @Body({ schema: loginSchema }) body: LoginDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    return this.signIn(res, await this.auth.login(body));
  }

  /**
   * Renews the session from the refresh cookie: new access + refresh cookies,
   * returns `{ user }`. 401 (and both cookies cleared) if the refresh token is
   * missing, expired or revoked — the user has to log in again.
   */
  @Public()
  @Post('refresh')
  @HttpCode(200)
  async refresh(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    try {
      const token: string | undefined = req.cookies[REFRESH_COOKIE];
      return this.signIn(res, await this.auth.refresh(token));
    } catch (error) {
      this.clearCookies(res);
      throw error;
    }
  }

  /**
   * Revokes the refresh token (all of the user's refresh tokens) and clears
   * both cookies. Public, so an expired session can still log out.
   */
  @Public()
  @Post('logout')
  @HttpCode(204)
  async logout(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ): Promise<void> {
    const token: string | undefined = req.cookies[REFRESH_COOKIE];
    await this.auth.revoke(token);
    this.clearCookies(res);
  }

  /** The signed-in user (any role). */
  @Get('me')
  me(@CurrentUser() user: AuthUser) {
    return this.auth.me(user.id);
  }

  private signIn(
    res: Response,
    { accessToken, refreshToken, user }: LoginResult,
  ) {
    res.cookie(ACCESS_COOKIE, accessToken, {
      ...this.cookieOption,
      maxAge: this.accessMaxAge,
    });
    res.cookie(REFRESH_COOKIE, refreshToken, {
      ...this.cookieOption,
      path: REFRESH_COOKIE_PATH,
      maxAge: this.refreshMaxAge,
    });
    return { user };
  }

  private clearCookies(res: Response): void {
    res.clearCookie(ACCESS_COOKIE, this.cookieOption);
    res.clearCookie(REFRESH_COOKIE, {
      ...this.cookieOption,
      path: REFRESH_COOKIE_PATH,
    });
  }
}
