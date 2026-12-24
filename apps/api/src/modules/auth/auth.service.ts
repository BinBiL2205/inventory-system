import { Inject, Injectable } from '@nestjs/common';
import type { AuthUser, LoginRequest } from '@repo/contracts';
import { AuditLoggerService } from '../../shared/audit/audit-logger.service';
import { DB_CLIENT } from '../../shared/database/database.module';
import type { DbClient } from '../../shared/database/kysely';
import { DomainError } from '../../shared/errors/domain.error';
import { ErrorCode } from '../../shared/errors/error-codes';
import { AuthRepository } from './auth.repository';
import { verifyPassword } from './password.util';
import { SessionService } from './session.service';

const MAX_ATTEMPTS = 10;
const WINDOW_MS = 15 * 60 * 1000;

@Injectable()
export class AuthService {
  private readonly loginAttempts = new Map<string, { count: number; resetAt: number }>();

  constructor(
    @Inject(DB_CLIENT) private readonly db: DbClient,
    private readonly authRepository: AuthRepository,
    private readonly sessionService: SessionService,
    private readonly auditLogger: AuditLoggerService,
  ) {}

  async login(input: LoginRequest): Promise<{ user: AuthUser; token: string }> {
    this.enforceRateLimit(input.email);

    const record = await this.authRepository.findByEmail(input.email);
    if (!record || !record.is_active || !verifyPassword(input.password, record.password_hash)) {
      this.recordFailedAttempt(input.email);
      throw new DomainError(ErrorCode.UNAUTHORIZED, 'Email atau password salah', 401);
    }

    this.loginAttempts.delete(input.email);

    const user: AuthUser = {
      id: record.id,
      email: record.email,
      role: record.role,
    };

    const token = this.sessionService.createToken(user);

    await this.auditLogger.log(this.db, {
      actorId: user.id,
      action: 'auth.login',
      entity: 'users',
      entityId: user.id,
      after: { email: user.email, role: user.role },
    });

    return { user, token };
  }

  async getMe(userId: string): Promise<AuthUser> {
    const record = await this.authRepository.findById(userId);
    if (!record || !record.is_active) {
      throw new DomainError(ErrorCode.UNAUTHORIZED, 'Sesi tidak valid', 401);
    }

    return {
      id: record.id,
      email: record.email,
      role: record.role,
    };
  }

  private enforceRateLimit(key: string): void {
    const entry = this.loginAttempts.get(key);
    if (!entry) {
      return;
    }

    if (Date.now() > entry.resetAt) {
      this.loginAttempts.delete(key);
      return;
    }

    if (entry.count >= MAX_ATTEMPTS) {
      throw new DomainError(
        ErrorCode.CONFLICT,
        'Terlalu banyak percobaan login. Silakan coba lagi beberapa menit lagi.',
        429,
      );
    }
  }

  private recordFailedAttempt(key: string): void {
    const now = Date.now();
    const entry = this.loginAttempts.get(key);
    if (!entry || now > entry.resetAt) {
      this.loginAttempts.set(key, { count: 1, resetAt: now + WINDOW_MS });
      return;
    }
    entry.count += 1;
  }
}
