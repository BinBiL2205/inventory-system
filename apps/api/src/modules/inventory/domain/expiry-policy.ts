export const EXPIRY_WARNING_DAYS = 30;

/**
 * Mengembalikan tanggal hari ini dalam format `YYYY-MM-DD` pada zona waktu `Asia/Jakarta`.
 */
export function getJakartaTodayDate(now: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
}

/**
 * Batch dianggap kedaluwarsa bila `expiry_date < tanggal hari ini (Asia/Jakarta)`.
 */
export function isBatchExpired(expiryDate: string, todayJakarta: string = getJakartaTodayDate()): boolean {
  return expiryDate < todayJakarta;
}

/**
 * Batch masuk kategori peringatan bila belum kedaluwarsa tetapi sisa hari <= `EXPIRY_WARNING_DAYS`.
 */
export function isBatchExpiringSoon(
  expiryDate: string,
  todayJakarta: string = getJakartaTodayDate(),
  warningDays: number = EXPIRY_WARNING_DAYS,
): boolean {
  if (isBatchExpired(expiryDate, todayJakarta)) {
    return false;
  }

  const expiryMs = Date.parse(`${expiryDate}T00:00:00Z`);
  const todayMs = Date.parse(`${todayJakarta}T00:00:00Z`);
  const diffDays = Math.floor((expiryMs - todayMs) / (24 * 60 * 60 * 1000));
  return diffDays <= warningDays;
}
