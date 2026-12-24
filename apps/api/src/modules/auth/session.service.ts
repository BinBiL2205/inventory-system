import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import type { UserRole } from '@repo/contracts';
import type { Response } from 'express';
import { getEnv } from '../../shared/config/env';

export interface SessionPayload {
  userId: string;
  email: string;
  role: UserRole;
  exp: number;
}

const SESSION_TTL_MS = 24 * 60 * 60 * 1000; // 24 jam

@Injectable()
export class SessionService {
  createToken(user: { id: string; email: string; role: UserRole }): string {
    const payload: SessionPayload = {
      userId: user.id,
      email: user.email,
      role: user.role,
      exp: Date.now() + SESSION_TTL_MS,
    };

    const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
    const signature = this.sign(encoded);
    return `${encoded}.${signature}`;
  }

  verifyToken(token: string): SessionPayload | null {
    const parts = token.split('.');
    if (parts.length !== 2) {
      return null;
    }

    const [encoded, signature] = parts;
    if (!encoded || !signature) {
      return null;
    }

    const expected = Buffer.from(this.sign(encoded), 'utf8');
    const actual = Buffer.from(signature, 'utf8');
    if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) {
      return null;
    }

    try {
      const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as SessionPayload;
      if (!payload.userId || !payload.email || !payload.role || Date.now() > payload.exp) {
        return null;
      }
      return payload;
    } catch {
      return null;
    }
  }

  setSessionCookies(res: Response, token: string): void {
    const env = getEnv();
    const csrfToken = randomBytes(24).toString('hex');

    res.cookie(env.COOKIE_NAME, token, {
      httpOnly: true,
      secure: env.COOKIE_SECURE,
      sameSite: env.COOKIE_SAME_SITE,
      maxAge: SESSION_TTL_MS,
      path: '/',
    });

    res.cookie(env.CSRF_COOKIE_NAME, csrfToken, {
      httpOnly: false,
      secure: env.COOKIE_SECURE,
      sameSite: env.COOKIE_SAME_SITE,
      maxAge: SESSION_TTL_MS,
      path: '/',
    });
  }

  clearSessionCookies(res: Response): void {
    const env = getEnv();
    res.clearCookie(env.COOKIE_NAME, { path: '/' });
    res.clearCookie(env.CSRF_COOKIE_NAME, { path: '/' });
  }

  private sign(data: string): string {
    return createHmac('sha256', getEnv().COOKIE_SECRET).update(data).digest('base64url');
  }
}

export function parseCookieHeader(cookieHeader: string | undefined): Record<string, string> {
  const cookies: Record<string, string> = {};
  if (!cookieHeader) {
    return cookies;
  }

  for (const part of cookieHeader.split(';')) {
    const eqIndex = part.indexOf('=');
    if (eqIndex <= 0) {
      continue;
    }
    const key = part.slice(0, eqIndex).trim();
    const value = part.slice(eqIndex + 1).trim();
    cookies[key] = decodeURIComponent(value);
  }
  return cookies;
}
