import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import type { Request } from 'express';
import { getEnv } from '../../shared/config/env';
import { DomainError } from '../../shared/errors/domain.error';
import { ErrorCode } from '../../shared/errors/error-codes';
import type { AuthenticatedUser } from '../../shared/http/decorators/current-user.decorator';
import { parseCookieHeader, SessionService } from './session.service';

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private readonly sessionService: SessionService) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request & { user?: AuthenticatedUser }>();
    const env = getEnv();
    const cookies = parseCookieHeader(request.headers.cookie);

    const token = cookies[env.COOKIE_NAME];
    if (!token) {
      throw new DomainError(ErrorCode.UNAUTHORIZED, 'Silakan login terlebih dahulu', 401);
    }

    const payload = this.sessionService.verifyToken(token);
    if (!payload) {
      throw new DomainError(ErrorCode.UNAUTHORIZED, 'Sesi tidak valid atau sudah berakhir', 401);
    }

    if (!SAFE_METHODS.has(request.method.toUpperCase())) {
      const csrfCookie = cookies[env.CSRF_COOKIE_NAME];
      const csrfHeaderRaw = request.headers['x-csrf-token'];
      const csrfHeader = Array.isArray(csrfHeaderRaw) ? csrfHeaderRaw[0] : csrfHeaderRaw;

      if (!csrfCookie || !csrfHeader || csrfCookie !== csrfHeader) {
        throw new DomainError(ErrorCode.FORBIDDEN, 'Token CSRF tidak valid', 403);
      }
    }

    request.user = {
      id: payload.userId,
      email: payload.email,
      role: payload.role,
    };

    return true;
  }
}
