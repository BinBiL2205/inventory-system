import { Injectable } from '@nestjs/common';
import type { DbExecutor } from '../../shared/database/kysely';
import { getJakartaTodayDate } from './domain/expiry-policy';
import { allocateFefo, type FefoAllocation } from './domain/fefo-allocator';
import { StockBalanceRepository, type InsertMovementInput } from './repositories/stock-balance.repo';
import { StockMovementRepository } from './repositories/stock-movement.repo';

function toDateOnlyString(value: Date | string): string {
  if (typeof value === 'string') {
    return value.slice(0, 10);
  }
  return value.toISOString().slice(0, 10);
}

@Injectable()
export class InventoryService {
  constructor(
    private readonly stockBalanceRepo: StockBalanceRepository,
    private readonly stockMovementRepo: StockMovementRepository,
  ) {}

  /**
   * Mengunci baris saldo secara FEFO lalu menghitung alokasi batch.
   * Wajib dipanggil di dalam transaksi (`withTransaction`).
   */
  async lockAndAllocateFefo(
    trx: DbExecutor,
    params: {
      productId: string;
      warehouseId: string;
      requestedQty: string;
      todayJakarta?: string;
    },
  ): Promise<FefoAllocation[]> {
    const lockedRows = await this.stockBalanceRepo.lockCandidatesByProduct(
      trx,
      params.productId,
      params.warehouseId,
    );

    const candidates = lockedRows.map((row) => ({
      batchId: row.batch_id,
      warehouseId: row.warehouse_id,
      warehouseType: row.warehouse_type,
      expiryDate: toDateOnlyString(row.expiry_date),
      createdAt: row.batch_created_at,
      onHand: row.on_hand,
      reserved: row.reserved,
    }));

    return allocateFefo(
      candidates,
      params.requestedQty,
      params.todayJakarta ?? getJakartaTodayDate(),
    );
  }

  recordMovement(trx: DbExecutor, input: InsertMovementInput): Promise<{ id: string }> {
    return this.stockMovementRepo.insert(trx, input);
  }
}
