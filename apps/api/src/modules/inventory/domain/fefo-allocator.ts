import { Decimal, parseDecimalString, toFixed4 } from '@repo/contracts';
import { InsufficientStockError } from '../../../shared/errors/domain.error';
import { getJakartaTodayDate, isBatchExpired } from './expiry-policy';

export interface FefoCandidateBatch {
  batchId: string;
  warehouseId: string;
  warehouseType: 'normal' | 'quarantine';
  expiryDate: string; // YYYY-MM-DD
  createdAt: Date;
  onHand: string; // NUMERIC(18,4) string
  reserved: string; // NUMERIC(18,4) string
}

export interface FefoAllocation {
  batchId: string;
  warehouseId: string;
  qty: string; // NUMERIC(18,4) string
}

/**
 * Alokasi FEFO murni (tanpa I/O database):
 * 1. Abaikan gudang `quarantine` dan batch yang sudah kedaluwarsa (`expiry_date < hari ini Asia/Jakarta`).
 * 2. Urutkan berdasarkan `expiry_date` terdekat, lalu `created_at` tertua.
 * 3. Ambil dari `available = on_hand - reserved` hingga kebutuhan terpenuhi.
 * 4. Jika total stok tersedia kurang dari permintaan, lempar `InsufficientStockError`.
 */
export function allocateFefo(
  candidates: readonly FefoCandidateBatch[],
  requestedQty: string,
  todayJakarta: string = getJakartaTodayDate(),
): FefoAllocation[] {
  const target = parseDecimalString(requestedQty);
  if (target.lte(0)) {
    throw new InsufficientStockError('Jumlah permintaan alokasi harus lebih dari 0');
  }

  const eligible = candidates
    .filter(
      (batch) =>
        batch.warehouseType === 'normal' &&
        !isBatchExpired(batch.expiryDate, todayJakarta),
    )
    .sort((a, b) => {
      if (a.expiryDate !== b.expiryDate) {
        return a.expiryDate.localeCompare(b.expiryDate);
      }
      return a.createdAt.getTime() - b.createdAt.getTime();
    });

  const allocations: FefoAllocation[] = [];
  let remaining = target;

  for (const batch of eligible) {
    if (remaining.lte(0)) {
      break;
    }

    const available = parseDecimalString(batch.onHand).minus(parseDecimalString(batch.reserved));
    if (available.lte(0)) {
      continue;
    }

    const take = Decimal.min(available, remaining);
    allocations.push({
      batchId: batch.batchId,
      warehouseId: batch.warehouseId,
      qty: toFixed4(take),
    });
    remaining = remaining.minus(take);
  }

  if (remaining.gt(0)) {
    throw new InsufficientStockError('Stok tersedia tidak mencukupi untuk alokasi FEFO', {
      requested: toFixed4(target),
      shortfall: toFixed4(remaining),
    });
  }

  return allocations;
}
