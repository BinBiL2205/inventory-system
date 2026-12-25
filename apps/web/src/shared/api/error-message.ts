import { ApiClientError } from './client';

export interface FormattedUiError {
  code?: string;
  message: string;
}

const ERROR_MESSAGE_MAP: Record<string, string> = {
  ERR_UNAUTHORIZED: 'Sesi Anda belum aktif atau sudah berakhir. Silakan masuk kembali.',
  ERR_FORBIDDEN: 'Anda tidak memiliki izin untuk melakukan tindakan ini.',
  ERR_UNIQUE_VIOLATION: 'Data dengan kode atau nilai tersebut sudah terdaftar.',
  ERR_FOREIGN_KEY_VIOLATION: 'Data terkait tidak ditemukan atau tidak valid.',
  ERR_CHECK_VIOLATION: 'Nilai yang dimasukkan melanggar aturan validasi database.',
  ERR_VALIDATION_ERROR: 'Data yang dimasukkan belum valid. Periksa kembali isian form.',
  ERR_INSUFFICIENT_STOCK: 'Stok tersedia tidak mencukupi untuk transaksi ini.',
  ERR_TIMEOUT: 'Permintaan melebihi batas waktu. Silakan coba lagi.',
};

/**
 * Memetakan error API/jaringan menjadi pesan Bahasa Indonesia yang jelas dan konsisten
 * untuk ditampilkan di `ErrorBanner`.
 */
export function formatUiError(
  err: unknown,
  fallbackMessage = 'Terjadi kesalahan saat memproses permintaan.',
): FormattedUiError {
  if (err instanceof ApiClientError) {
    return {
      code: err.code,
      message: ERROR_MESSAGE_MAP[err.code] ?? (err.message || fallbackMessage),
    };
  }

  return {
    code: 'ERR_NETWORK',
    message: 'Tidak dapat terhubung ke server. Pastikan koneksi dan layanan API aktif.',
  };
}
