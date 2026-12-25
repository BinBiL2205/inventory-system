import { Module } from '@nestjs/common';
import { AuthModule } from './modules/auth/auth.module';
import { CatalogModule } from './modules/catalog/catalog.module';
import { DocumentsModule } from './modules/documents/documents.module';
import { InventoryModule } from './modules/inventory/inventory.module';
import { AuditLoggerService } from './shared/audit/audit-logger.service';
import { DatabaseModule } from './shared/database/database.module';

@Module({
  imports: [DatabaseModule, AuthModule, CatalogModule, InventoryModule, DocumentsModule],
  controllers: [],
  providers: [AuditLoggerService],
})
export class AppModule {}
