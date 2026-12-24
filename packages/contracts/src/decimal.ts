import Decimal from 'decimal.js';

/**
 * Konfigurasi global Decimal untuk seluruh kalkulasi stok dan uang.
 * Hindari penggunaan `Number` bawaan JS untuk aritmetika desimal.
 */
Decimal.set({
  precision: 28,
  rounding: Decimal.ROUND_HALF_UP,
});

export type DecimalInput = Decimal | string;

/**
 * Pattern string desimal yang valid untuk PostgreSQL NUMERIC(18,4):
 * opsional tanda minus, maksimal 14 digit integer, opsional hingga 4 digit desimal.
 */
export const DECIMAL_STRING_REGEX = /^-?\d{1,14}(\.\d{1,4})?$/;

/**
 * Mengubah string desimal menjadi instance `Decimal`.
 * Melempar error jika input bukan string desimal yang valid atau tidak finite.
 */
export function parseDecimalString(value: string): Decimal {
  if (typeof value !== 'string' || !DECIMAL_STRING_REGEX.test(value.trim())) {
    throw new Error(`Format desimal tidak valid: "${value}"`);
  }

  const decimal = new Decimal(value.trim());
  if (!decimal.isFinite()) {
    throw new Error(`Nilai desimal tidak finite: "${value}"`);
  }

  return decimal;
}

/**
 * Memformat `Decimal` atau string desimal menjadi string presisi tetap 4 angka di belakang koma.
 */
export function toFixed4(value: DecimalInput): string {
  const decimal = value instanceof Decimal ? value : parseDecimalString(value);
  return decimal.toFixed(4);
}

export { Decimal };
