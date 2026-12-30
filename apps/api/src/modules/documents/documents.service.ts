import { randomUUID } from 'node:crypto';
import { Inject, Injectable } from '@nestjs/common';
import {
  parseDecimalString,
  toFixed4,
  type CreateIssueRequest,
  type CreateReceiptRequest,
} from '@repo/contracts';
import { AuditLoggerService } from '../../shared/audit/audit-logger.service';
import { DB_CLIENT } from '../../shared/database/database.module';
import { withTransaction, type DbClient } from '../../shared/database/kysely';
import { DomainError } from '../../shared/errors/domain.error';
import { ErrorCode } from '../../shared/errors/error-codes';
import { InventoryService } from '../inventory/inventory.service';
import { StockBalanceRepository } from '../inventory/repositories/stock-balance.repo';

@Injectable()
export class DocumentsService {
  constructor(
    @Inject(DB_CLIENT) private readonly db: DbClient,
    private readonly stockBalanceRepo: StockBalanceRepository,
    private readonly inventoryService: InventoryService,
    private readonly auditLogger: AuditLoggerService,
  ) {}

  /**
   * Membuat dan langsung mem-posting dokumen Barang Masuk (`receipt`)
   * dalam satu transaksi atomik:
   * documents -> batches -> document_lines -> stock_balances -> stock_movements -> audit_logs.
   */
  async createAndPostReceipt(actorId: string, input: CreateReceiptRequest) {
    const operationId = randomUUID();
    const docNumber = `RCV-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

    return withTransaction(this.db, async (trx) => {
      const doc = await trx
        .insertInto('documents')
        .values({
          number: docNumber,
          type: 'receipt',
          status: 'posted',
          target_warehouse_id: input.target_warehouse_id,
          reason: input.reason ?? null,
          created_by: actorId,
          posted_by: actorId,
          posted_at: new Date(),
        })
        .returning(['id', 'number', 'type', 'status', 'target_warehouse_id', 'posted_at'])
        .executeTakeFirstOrThrow();

      const createdLines: Array<{
        lineId: string;
        batchId: string;
        batchNumber: string;
        qtyBase: string;
      }> = [];

      for (const line of input.lines) {
        const unitCost = parseDecimalString(line.unit_cost);
        if (unitCost.lt(0)) {
          throw new DomainError(ErrorCode.VALIDATION_ERROR, 'Harga beli (unit_cost) tidak boleh negatif', 400);
        }

        const qtyBase = toFixed4(parseDecimalString(line.qty).mul(parseDecimalString(line.factor)));

        const batch = await trx
          .insertInto('batches')
          .values({
            product_id: line.product_id,
            batch_number: line.batch_number,
            expiry_date: new Date(`${line.expiry_date}T00:00:00Z`),
            unit_cost: toFixed4(unitCost),
          })
          .returning(['id', 'batch_number'])
          .executeTakeFirstOrThrow();

        const docLine = await trx
          .insertInto('document_lines')
          .values({
            document_id: doc.id,
            product_id: line.product_id,
            batch_id: batch.id,
            batch_number: line.batch_number,
            expiry_date: new Date(`${line.expiry_date}T00:00:00Z`),
            unit_cost: toFixed4(unitCost),
            qty: line.qty,
            unit: line.unit,
            factor: line.factor,
          })
          .returning(['id'])
          .executeTakeFirstOrThrow();

        await this.stockBalanceRepo.ensureRow(trx, {
          batchId: batch.id,
          productId: line.product_id,
          warehouseId: input.target_warehouse_id,
        });

        await this.stockBalanceRepo.updateBalance(trx, {
          batchId: batch.id,
          warehouseId: input.target_warehouse_id,
          onHand: qtyBase,
          reserved: '0.0000',
        });

        await this.inventoryService.recordMovement(trx, {
          operationId,
          batchId: batch.id,
          warehouseId: input.target_warehouse_id,
          qtyDelta: qtyBase,
          movementType: 'receipt',
          documentLineId: docLine.id,
          createdBy: actorId,
        });

        createdLines.push({
          lineId: docLine.id,
          batchId: batch.id,
          batchNumber: batch.batch_number,
          qtyBase,
        });
      }

      await this.auditLogger.log(trx, {
        actorId,
        action: 'document.receipt.post',
        entity: 'documents',
        entityId: doc.id,
        after: { number: doc.number, lines: createdLines },
      });

      return {
        document: doc,
        operation_id: operationId,
        lines: createdLines,
      };
    });
  }

  async listStocks() {
    const rows = await this.db
      .selectFrom('stock_balances as sb')
      .innerJoin('batches as b', 'b.id', 'sb.batch_id')
      .innerJoin('products as p', 'p.id', 'sb.product_id')
      .innerJoin('warehouses as w', 'w.id', 'sb.warehouse_id')
      .select([
        'sb.batch_id',
        'sb.product_id',
        'p.sku',
        'p.name as product_name',
        'p.base_unit',
        'sb.warehouse_id',
        'w.code as warehouse_code',
        'w.name as warehouse_name',
        'w.type as warehouse_type',
        'b.batch_number',
        'b.expiry_date',
        'b.unit_cost',
        'sb.on_hand',
        'sb.reserved',
      ])
      .orderBy('p.sku', 'asc')
      .orderBy('b.expiry_date', 'asc')
      .orderBy('sb.batch_id', 'asc')
      .execute();

    return rows.map((row) => ({
      ...row,
      available: toFixed4(parseDecimalString(row.on_hand).minus(parseDecimalString(row.reserved))),
    }));
  }

  /**
   * Membuat dan mem-posting Barang Keluar (`issue`) non-penjualan dengan alokasi FEFO
   * dalam satu transaksi atomik (`SELECT ... FOR UPDATE`).
   */
  async createAndPostIssue(actorId: string, input: CreateIssueRequest) {
    const operationId = randomUUID();
    const docNumber = `ISS-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

    return withTransaction(this.db, async (trx) => {
      const doc = await trx
        .insertInto('documents')
        .values({
          number: docNumber,
          type: 'issue',
          status: 'posted',
          source_warehouse_id: input.source_warehouse_id,
          reason: input.reason,
          created_by: actorId,
          posted_by: actorId,
          posted_at: new Date(),
        })
        .returning(['id', 'number', 'type', 'status', 'source_warehouse_id', 'posted_at'])
        .executeTakeFirstOrThrow();

      const allocatedLines: Array<{
        lineId: string;
        batchId: string;
        qtyBase: string;
      }> = [];

      for (const line of input.lines) {
        const requestedBase = toFixed4(
          parseDecimalString(line.qty).mul(parseDecimalString(line.factor)),
        );

        const allocations = await this.inventoryService.lockAndAllocateFefo(trx, {
          productId: line.product_id,
          warehouseId: input.source_warehouse_id,
          requestedQty: requestedBase,
        });

        for (const alloc of allocations) {
          const current = await trx
            .selectFrom('stock_balances')
            .select(['on_hand', 'reserved'])
            .where('batch_id', '=', alloc.batchId)
            .where('warehouse_id', '=', alloc.warehouseId)
            .executeTakeFirstOrThrow();

          const nextOnHand = toFixed4(
            parseDecimalString(current.on_hand).minus(parseDecimalString(alloc.qty)),
          );
          const qtyDelta = toFixed4(parseDecimalString(alloc.qty).negated());

          const docLine = await trx
            .insertInto('document_lines')
            .values({
              document_id: doc.id,
              product_id: line.product_id,
              batch_id: alloc.batchId,
              qty: qtyDelta,
              unit: line.unit,
              factor: line.factor,
            })
            .returning(['id'])
            .executeTakeFirstOrThrow();

          await this.stockBalanceRepo.updateBalance(trx, {
            batchId: alloc.batchId,
            warehouseId: alloc.warehouseId,
            onHand: nextOnHand,
            reserved: current.reserved,
          });

          await this.inventoryService.recordMovement(trx, {
            operationId,
            batchId: alloc.batchId,
            warehouseId: alloc.warehouseId,
            qtyDelta,
            movementType: 'issue',
            documentLineId: docLine.id,
            createdBy: actorId,
          });

          allocatedLines.push({
            lineId: docLine.id,
            batchId: alloc.batchId,
            qtyBase: alloc.qty,
          });
        }
      }

      await this.auditLogger.log(trx, {
        actorId,
        action: 'document.issue.post',
        entity: 'documents',
        entityId: doc.id,
        after: { number: doc.number, reason: input.reason, lines: allocatedLines },
      });

      return {
        document: doc,
        operation_id: operationId,
        lines: allocatedLines,
      };
    });
  }

  listMovements() {
    return this.db
      .selectFrom('stock_movements as sm')
      .innerJoin('batches as b', 'b.id', 'sm.batch_id')
      .innerJoin('products as p', 'p.id', 'b.product_id')
      .innerJoin('warehouses as w', 'w.id', 'sm.warehouse_id')
      .innerJoin('users as u', 'u.id', 'sm.created_by')
      .select([
        'sm.id',
        'sm.operation_id',
        'sm.movement_type',
        'sm.qty_delta',
        'sm.created_at',
        'p.sku',
        'p.name as product_name',
        'p.base_unit',
        'b.batch_number',
        'w.code as warehouse_code',
        'u.email as created_by_email',
      ])
      .orderBy('sm.created_at', 'desc')
      .orderBy('sm.id', 'desc')
      .limit(200)
      .execute();
  }
}
