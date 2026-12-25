import { Injectable } from '@nestjs/common';
import type { DbExecutor } from '../../../shared/database/kysely';
import type { InsertMovementInput } from './stock-balance.repo';

/**
 * Repository append-only untuk tabel `stock_movements`.
 * Tidak menyediakan method UPDATE atau DELETE.
 */
@Injectable()
export class StockMovementRepository {
  async insert(trx: DbExecutor, input: InsertMovementInput): Promise<{ id: string }> {
    return trx
      .insertInto('stock_movements')
      .values({
        operation_id: input.operationId,
        batch_id: input.batchId,
        warehouse_id: input.warehouseId,
        qty_delta: input.qtyDelta,
        movement_type: input.movementType,
        document_line_id: input.documentLineId ?? null,
        reservation_id: input.reservationId ?? null,
        created_by: input.createdBy,
      })
      .returning(['id'])
      .executeTakeFirstOrThrow();
  }
}
