import { Module } from '@nestjs/common';
import { AuditLoggerService } from '../../shared/audit/audit-logger.service';
import { AuthModule } from '../auth/auth.module';
import { InventoryModule } from '../inventory/inventory.module';
import { DocumentsController } from './documents.controller';
import { DocumentsService } from './documents.service';

@Module({
  imports: [AuthModule, InventoryModule],
  controllers: [DocumentsController],
  providers: [DocumentsService, AuditLoggerService],
  exports: [DocumentsService],
})
export class DocumentsModule {}
