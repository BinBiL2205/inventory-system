import { Module } from '@nestjs/common';
import { InventoryService } from './inventory.service';
import { StockBalanceRepository } from './repositories/stock-balance.repo';
import { StockMovementRepository } from './repositories/stock-movement.repo';

@Module({
  providers: [StockBalanceRepository, StockMovementRepository, InventoryService],
  exports: [StockBalanceRepository, StockMovementRepository, InventoryService],
})
export class InventoryModule {}
