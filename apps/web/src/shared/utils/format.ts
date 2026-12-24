import { toFixed4 } from '@repo/contracts';

const jakartaDateFormatter = new Intl.DateTimeFormat('id-ID', {
  timeZone: 'Asia/Jakarta',
  day: '2-digit',
  month: 'short',
  year: 'numeric',
});

const jakartaDateTimeFormatter = new Intl.DateTimeFormat('id-ID', {
  timeZone: 'Asia/Jakarta',
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});

/**
 * Memformat string desimal menjadi format tampilan presisi 4 desimal (tabular-nums).
 * Tidak memakai `Number` bawaan JS untuk menghindari kehilangan presisi.
 */
export function formatTabularDecimal(value: string): string {
  return toFixed4(value);
}

/**
 * Memformat tanggal ke zona waktu `Asia/Jakarta`.
 */
export function formatJakartaDate(value: Date | string): string {
  const date = typeof value === 'string' ? new Date(value) : value;
  return jakartaDateFormatter.format(date);
}

/**
 * Memformat tanggal & jam ke zona waktu `Asia/Jakarta`.
 */
export function formatJakartaDateTime(value: Date | string): string {
  const date = typeof value === 'string' ? new Date(value) : value;
  return jakartaDateTimeFormatter.format(date);
}
