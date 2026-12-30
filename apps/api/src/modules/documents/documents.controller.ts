import { Body, Controller, Get, Post, UseGuards, UseInterceptors } from '@nestjs/common';
import {
  createIssueSchema,
  createReceiptSchema,
  type CreateIssueRequest,
  type CreateReceiptRequest,
} from '@repo/contracts';
import { CurrentUser, type AuthenticatedUser } from '../../shared/http/decorators/current-user.decorator';
import { Roles } from '../../shared/http/decorators/roles.decorator';
import { IdempotencyInterceptor } from '../../shared/http/idempotency.interceptor';
import { ZodValidationPipe } from '../../shared/http/zod-validation.pipe';
import { AuthGuard } from '../auth/auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { DocumentsService } from './documents.service';

@Controller()
@UseGuards(AuthGuard, RolesGuard)
export class DocumentsController {
  constructor(private readonly documentsService: DocumentsService) {}

  @Post('documents/receipt')
  @Roles('admin', 'supervisor')
  @UseInterceptors(IdempotencyInterceptor)
  createReceipt(
    @CurrentUser() user: AuthenticatedUser,
    @Body(new ZodValidationPipe(createReceiptSchema)) body: CreateReceiptRequest,
  ) {
    return this.documentsService.createAndPostReceipt(user.id, body);
  }

  @Post('documents/issue')
  @Roles('admin', 'supervisor')
  @UseInterceptors(IdempotencyInterceptor)
  createIssue(
    @CurrentUser() user: AuthenticatedUser,
    @Body(new ZodValidationPipe(createIssueSchema)) body: CreateIssueRequest,
  ) {
    return this.documentsService.createAndPostIssue(user.id, body);
  }

  @Get('stocks')
  listStocks() {
    return this.documentsService.listStocks();
  }

  @Get('stock-movements')
  listMovements() {
    return this.documentsService.listMovements();
  }
}
