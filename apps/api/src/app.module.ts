import { Module } from '@nestjs/common';
import { AuditLoggerService } from './shared/audit/audit-logger.service';

@Module({
  imports: [],
  controllers: [],
  providers: [AuditLoggerService],
})
export class AppModule {}
