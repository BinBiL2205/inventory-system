import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import type { Request } from 'express';
import { type Observable } from 'rxjs';
import { z } from 'zod';
import { DomainError } from '../errors/domain.error';
import { ErrorCode } from '../errors/error-codes';

export const IDEMPOTENCY_KEY_HEADER = 'idempotency-key';
const uuidV4Schema = z.string().uuid();

/**
 * Interceptor kerangka untuk mewajibkan & memvalidasi header `Idempotency-Key` (UUID v4)
 * pada endpoint mutasi stok.
 *
 * Penyimpanan status `in_progress` / `completed` dan hash payload ke tabel `idempotency_keys`
 * diimplementasikan bersama modul database/transaksi saat fitur mutasi stok dibangun.
 */
@Injectable()
export class IdempotencyInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const request = context.switchToHttp().getRequest<Request>();
    const headerValue = request.headers[IDEMPOTENCY_KEY_HEADER];
    const key = Array.isArray(headerValue) ? headerValue[0] : headerValue;

    if (!key) {
      throw new DomainError(
        ErrorCode.IDEMPOTENCY_KEY_MISSING,
        'Header Idempotency-Key wajib disertakan untuk aksi yang mengubah stok',
        400,
      );
    }

    const parsed = uuidV4Schema.safeParse(key);
    if (!parsed.success) {
      throw new DomainError(
        ErrorCode.VALIDATION_ERROR,
        'Header Idempotency-Key harus berupa UUID v4 yang valid',
        400,
      );
    }

    return next.handle();
  }
}
