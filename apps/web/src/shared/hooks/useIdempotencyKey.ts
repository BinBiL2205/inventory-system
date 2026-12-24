import { useCallback, useRef } from 'react';

/**
 * Menyimpan Idempotency-Key (UUID v4) selama payload form tidak berubah.
 * Panggil `resetKey()` setelah mutasi berhasil atau ketika isi form berubah.
 */
export function useIdempotencyKey() {
  const keyRef = useRef<string | null>(null);

  const getKey = useCallback((): string => {
    if (!keyRef.current) {
      keyRef.current = crypto.randomUUID();
    }
    return keyRef.current;
  }, []);

  const resetKey = useCallback((): void => {
    keyRef.current = null;
  }, []);

  return { getKey, resetKey };
}
