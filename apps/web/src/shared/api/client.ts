import { apiErrorResponseSchema, type ApiErrorResponse } from '@repo/contracts';

export class ApiClientError extends Error {
  public readonly status: number;
  public readonly code: string;
  public readonly details?: unknown;

  constructor(status: number, error: ApiErrorResponse) {
    super(error.message);
    this.name = 'ApiClientError';
    this.status = status;
    this.code = error.code;
    this.details = error.details;
  }
}

export interface RequestOptions extends Omit<RequestInit, 'body'> {
  body?: unknown;
  idempotencyKey?: string;
  csrfToken?: string;
}

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? '/api';
const DEFAULT_CSRF_COOKIE = 'inv_csrf';

function readCookie(name: string): string | undefined {
  if (typeof document === 'undefined') {
    return undefined;
  }
  const match = document.cookie.split('; ').find((row) => row.startsWith(`${name}=`));
  return match ? decodeURIComponent(match.slice(name.length + 1)) : undefined;
}

/**
 * HTTP client terstandar:
 * - Selalu mengirim credentials/cookie (`credentials: 'include'`)
 * - Melampirkan header `X-CSRF-Token` bila tersedia
 * - Melampirkan header `Idempotency-Key` pada request mutasi stok
 * - Menormalisasi error ke `{ code, message, details }`
 */
export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { body, idempotencyKey, csrfToken, headers: customHeaders, ...rest } = options;

  const headers = new Headers(customHeaders);
  if (body !== undefined && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const resolvedCsrf = csrfToken ?? readCookie(DEFAULT_CSRF_COOKIE);
  if (resolvedCsrf && !headers.has('X-CSRF-Token')) {
    headers.set('X-CSRF-Token', resolvedCsrf);
  }

  if (idempotencyKey) {
    headers.set('Idempotency-Key', idempotencyKey);
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...rest,
    credentials: 'include',
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (response.status === 204) {
    return undefined as T;
  }

  const contentType = response.headers.get('content-type') ?? '';
  const data: unknown = contentType.includes('application/json') ? await response.json() : null;

  if (!response.ok) {
    const parsed = apiErrorResponseSchema.safeParse(data);
    if (parsed.success) {
      throw new ApiClientError(response.status, parsed.data);
    }

    throw new ApiClientError(response.status, {
      code: response.status === 408 ? 'ERR_TIMEOUT' : 'ERR_UNKNOWN',
      message: `Permintaan gagal (HTTP ${response.status})`,
      details: data,
    });
  }

  return data as T;
}
