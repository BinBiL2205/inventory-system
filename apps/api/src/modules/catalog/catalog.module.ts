import { Module } from '@nestjs/common';
import { AuditLoggerService } from '../../shared/audit/audit-logger.service';
import { AuthModule } from '../auth/auth.module';
import { CatalogController } from './catalog.controller';
import { CatalogRepository } from './catalog.repository';
import { CatalogService } from './catalog.service';

@Module({
  imports: [AuthModule],
  controllers: [CatalogController],
  providers: [CatalogRepository, CatalogService, AuditLoggerService],
  exports: [CatalogService],
})
export class CatalogModule {}
