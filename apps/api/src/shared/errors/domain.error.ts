import { ErrorCode } from './error-codes';

export class DomainError extends Error {
  public readonly code: ErrorCode;
  public readonly httpStatus: number;
  public readonly details?: unknown;

  constructor(code: ErrorCode, message: string, httpStatus = 400, details?: unknown) {
    super(message);
    this.name = new.target.name;
    this.code = code;
    this.httpStatus = httpStatus;
    this.details = details;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export class InsufficientStockError extends DomainError {
  constructor(message = 'Stok tersedia tidak mencukupi', details?: unknown) {
    super(ErrorCode.INSUFFICIENT_STOCK, message, 409, details);
  }
}

export class InvalidStatusTransitionError extends DomainError {
  constructor(message = 'Transisi status tidak diizinkan', details?: unknown) {
    super(ErrorCode.INVALID_STATUS_TRANSITION, message, 409, details);
  }
}

export class IdempotencyConflictError extends DomainError {
  constructor(message = 'Idempotency-Key sudah dipakai dengan payload berbeda', details?: unknown) {
    super(ErrorCode.IDEMPOTENCY_CONFLICT, message, 409, details);
  }
}

export class IdempotencyInProgressError extends DomainError {
  constructor(message = 'Permintaan dengan Idempotency-Key ini sedang diproses', details?: unknown) {
    super(ErrorCode.IDEMPOTENCY_IN_PROGRESS, message, 409, details);
  }
}

export class BatchExpiredError extends DomainError {
  constructor(message = 'Batch sudah kedaluwarsa dan tidak dapat digunakan', details?: unknown) {
    super(ErrorCode.BATCH_EXPIRED, message, 409, details);
  }
}

export class OptimisticLockConflictError extends DomainError {
  constructor(message = 'Data telah diubah oleh pengguna lain, silakan muat ulang', details?: unknown) {
    super(ErrorCode.OPTIMISTIC_LOCK_CONFLICT, message, 409, details);
  }
}

export class NotFoundDomainError extends DomainError {
  constructor(message = 'Data tidak ditemukan', details?: unknown) {
    super(ErrorCode.NOT_FOUND, message, 404, details);
  }
}
