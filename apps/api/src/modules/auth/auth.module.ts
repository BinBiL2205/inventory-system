import { Module } from '@nestjs/common';
import { AuditLoggerService } from '../../shared/audit/audit-logger.service';
import { AuthController } from './auth.controller';
import { AuthGuard } from './auth.guard';
import { AuthRepository } from './auth.repository';
import { AuthService } from './auth.service';
import { RolesGuard } from './roles.guard';
import { SessionService } from './session.service';

@Module({
  controllers: [AuthController],
  providers: [AuthRepository, AuthService, SessionService, AuditLoggerService, AuthGuard, RolesGuard],
  exports: [SessionService, AuthGuard, RolesGuard],
})
export class AuthModule {}
