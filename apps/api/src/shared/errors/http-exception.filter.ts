import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import type { ApiErrorResponse } from '@repo/contracts';
import type { Response } from 'express';
import { DomainError } from './domain.error';
import { ErrorCode } from './error-codes';

interface PgDatabaseError {
  code?: string;
  constraint?: string;
  detail?: string;
  table?: string;
}

function isPgDatabaseError(err: unknown): err is PgDatabaseError {
  return (
    typeof err === 'object' &&
    err !== null &&
    'code' in err &&
    typeof (err as { code?: unknown }).code === 'string' &&
    /^[0-9A-Z]{5}$/.test((err as { code: string }).code)
  );
}

/**
 * Global exception filter yang memetakan DomainError, HttpException,
 * dan error PostgreSQL ke format terstandar: `{ code, message, details }`.
 */
@Catch()
export class GlobalHttpExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    if (exception instanceof DomainError) {
      const payload: ApiErrorResponse = {
        code: exception.code,
        message: exception.message,
        details: exception.details,
      };
      response.status(exception.httpStatus).json(payload);
      return;
    }

    if (isPgDatabaseError(exception)) {
      const mapped = this.mapPostgresError(exception);
      response.status(mapped.status).json(mapped.body);
      return;
    }

    if (exception instanceof HttpException) {
      const status = exception.getStatus();
      const raw = exception.getResponse();
      const message =
        typeof raw === 'string'
          ? raw
          : typeof raw === 'object' && raw !== null && 'message' in raw
            ? String((raw as { message: unknown }).message)
            : exception.message;

      const payload: ApiErrorResponse = {
        code: this.mapHttpStatusToCode(status),
        message,
        details: typeof raw === 'object' && raw !== null ? raw : undefined,
      };
      response.status(status).json(payload);
      return;
    }

    const payload: ApiErrorResponse = {
      code: ErrorCode.INTERNAL_ERROR,
      message: 'Terjadi kesalahan internal pada server',
    };
    response.status(HttpStatus.INTERNAL_SERVER_ERROR).json(payload);
  }

  private mapPostgresError(err: PgDatabaseError): { status: number; body: ApiErrorResponse } {
    switch (err.code) {
      case '23505':
        return {
          status: HttpStatus.CONFLICT,
          body: {
            code: ErrorCode.UNIQUE_VIOLATION,
            message: 'Data duplikat melanggar batasan unik',
            details: { constraint: err.constraint },
          },
        };
      case '23503':
        return {
          status: HttpStatus.BAD_REQUEST,
          body: {
            code: ErrorCode.FOREIGN_KEY_VIOLATION,
            message: 'Referensi data terkait tidak valid',
            details: { constraint: err.constraint },
          },
        };
      case '23514':
        return {
          status: HttpStatus.BAD_REQUEST,
          body: {
            code: ErrorCode.CHECK_VIOLATION,
            message: 'Nilai melanggar aturan integritas database',
            details: { constraint: err.constraint },
          },
        };
      case '40P01':
      case '40001':
        return {
          status: HttpStatus.CONFLICT,
          body: {
            code: ErrorCode.CONFLICT,
            message: 'Konflik transaksi bersamaan, silakan coba lagi',
            details: { pgCode: err.code },
          },
        };
      default:
        return {
          status: HttpStatus.INTERNAL_SERVER_ERROR,
          body: {
            code: ErrorCode.INTERNAL_ERROR,
            message: 'Kesalahan database',
          },
        };
    }
  }

  private mapHttpStatusToCode(status: number): ErrorCode {
    switch (status) {
      case HttpStatus.BAD_REQUEST:
      case HttpStatus.UNPROCESSABLE_ENTITY:
        return ErrorCode.VALIDATION_ERROR;
      case HttpStatus.UNAUTHORIZED:
        return ErrorCode.UNAUTHORIZED;
      case HttpStatus.FORBIDDEN:
        return ErrorCode.FORBIDDEN;
      case HttpStatus.NOT_FOUND:
        return ErrorCode.NOT_FOUND;
      case HttpStatus.CONFLICT:
        return ErrorCode.CONFLICT;
      default:
        return ErrorCode.INTERNAL_ERROR;
    }
  }
}
