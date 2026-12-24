import { Module } from '@nestjs/common';
import { AuthModule } from './modules/auth/auth.module';
import { AuditLoggerService } from './shared/audit/audit-logger.service';
import { DatabaseModule } from './shared/database/database.module';

@Module({
  imports: [DatabaseModule, AuthModule],
  controllers: [],
  providers: [AuditLoggerService],
})
export class AppModule {}
