import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'staging', 'production', 'test']).default('development'),
  PORT: z.coerce.number().int().positive().default(3000),
  DATABASE_URL: z.string().url('DATABASE_URL harus berupa connection string PostgreSQL yang valid'),
  CORS_ORIGIN: z.string().min(1),
  COOKIE_SECRET: z.string().min(16, 'COOKIE_SECRET minimal 16 karakter'),
  COOKIE_NAME: z.string().min(1).default('inv_session'),
  COOKIE_SECURE: z
    .enum(['true', 'false'])
    .default('false')
    .transform((value) => value === 'true'),
  COOKIE_SAME_SITE: z.enum(['lax', 'strict', 'none']).default('lax'),
  CSRF_COOKIE_NAME: z.string().min(1).default('inv_csrf'),
  IDEMPOTENCY_TTL_HOURS: z.coerce.number().int().min(1).max(168).default(48),
  TZ: z.string().default('Asia/Jakarta'),
});

export type AppEnv = z.infer<typeof envSchema>;

let cachedEnv: AppEnv | null = null;

/**
 * Validasi environment variable menggunakan Zod saat aplikasi boot.
 * Gagal cepat (fail-fast) jika ada konfigurasi yang hilang atau tidak valid.
 */
export function loadEnv(source: NodeJS.ProcessEnv = process.env): AppEnv {
  const parsed = envSchema.safeParse(source);
  if (!parsed.success) {
    const formatted = parsed.error.issues
      .map((issue) => `${issue.path.join('.') || 'env'}: ${issue.message}`)
      .join('; ');
    throw new Error(`Konfigurasi environment tidak valid: ${formatted}`);
  }

  cachedEnv = parsed.data;
  return parsed.data;
}

export function getEnv(): AppEnv {
  if (!cachedEnv) {
    return loadEnv();
  }
  return cachedEnv;
}
