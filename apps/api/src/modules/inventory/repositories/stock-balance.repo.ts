import { Inject, Injectable } from '@nestjs/common';
import type { MovementType } from '@repo/contracts';
import { DB_CLIENT } from '../../../shared/database/database.module';
import type { DbClient, DbExecutor } from '../../../shared/database/kysely';

export interface StockBalanceLockRow {
  batch_id: string;
  product_id: string;
  warehouse_id: string;
  warehouse_type: 'normal' | 'quarantine';
  expiry_date: Date | string;
  batch_created_at: Date;
  on_hand: string;
  reserved: string;
}

@Injectable()
export class StockBalanceRepository {
  constructor(@Inject(DB_CLIENT) private readonly db: DbClient) {}

  /**
   * Mengunci baris saldo produk di suatu gudang dalam urutan FEFO (`SELECT ... FOR UPDATE`)
   * agar terhindar dari race condition dan deadlock.
   */
  async lockCandidatesByProduct(
    trx: DbExecutor,
    productId: string,
    warehouseId: string,
  ): Promise<StockBalanceLockRow[]> {
    const rows = await trx
      .selectFrom('stock_balances as sb')
      .innerJoin('batches as b', 'b.id', 'sb.batch_id')
      .innerJoin('warehouses as w', 'w.id', 'sb.warehouse_id')
      .select([
        'sb.batch_id',
        'sb.product_id',
        'sb.warehouse_id',
        'w.type as warehouse_type',
        'b.expiry_date',
        'b.created_at as batch_created_at',
        'sb.on_hand',
        'sb.reserved',
      ])
      .where('sb.product_id', '=', productId)
      .where('sb.warehouse_id', '=', warehouseId)
      .orderBy('b.expiry_date', 'asc')
      .orderBy('b.created_at', 'asc')
      .orderBy('sb.batch_id', 'asc')
      .forUpdate()
      .execute();

    return rows as StockBalanceLockRow[];
  }

  async ensureRow(
    trx: DbExecutor,
    params: { batchId: string; productId: string; warehouseId: string },
  ): Promise<void> {
    await trx
      .insertInto('stock_balances')
      .values({
        batch_id: params.batchId,
        product_id: params.productId,
        warehouse_id: params.warehouseId,
        on_hand: '0.0000',
        reserved: '0.0000',
      })
      .onConflict((oc) => oc.columns(['batch_id', 'warehouse_id']).doNothing())
      .execute();
  }

  async updateBalance(
    trx: DbExecutor,
    params: {
      batchId: string;
      warehouseId: string;
      onHand: string;
      reserved: string;
    },
  ): Promise<void> {
    await trx
      .updateTable('stock_balances')
      .set({
        on_hand: params.onHand,
        reserved: params.reserved,
      })
      .where('batch_id', '=', params.batchId)
      .where('warehouse_id', '=', params.warehouseId)
      .execute();
  }
}

export interface InsertMovementInput {
  operationId: string;
  batchId: string;
  warehouseId: string;
  qtyDelta: string;
  movementType: MovementType;
  documentLineId?: string | null;
  reservationId?: string | null;
  createdBy: string;
}
