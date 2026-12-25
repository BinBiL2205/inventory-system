import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import {
  createCustomerSchema,
  createProductSchema,
  createWarehouseSchema,
  type CreateCustomerRequest,
  type CreateProductRequest,
  type CreateWarehouseRequest,
} from '@repo/contracts';
import { CurrentUser, type AuthenticatedUser } from '../../shared/http/decorators/current-user.decorator';
import { Roles } from '../../shared/http/decorators/roles.decorator';
import { ZodValidationPipe } from '../../shared/http/zod-validation.pipe';
import { AuthGuard } from '../auth/auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { CatalogService } from './catalog.service';

@Controller()
@UseGuards(AuthGuard, RolesGuard)
export class CatalogController {
  constructor(private readonly catalogService: CatalogService) {}

  @Get('warehouses')
  listWarehouses() {
    return this.catalogService.listWarehouses();
  }

  @Post('warehouses')
  @Roles('admin')
  createWarehouse(
    @CurrentUser() user: AuthenticatedUser,
    @Body(new ZodValidationPipe(createWarehouseSchema)) body: CreateWarehouseRequest,
  ) {
    return this.catalogService.createWarehouse(user.id, body);
  }

  @Get('products')
  listProducts() {
    return this.catalogService.listProducts();
  }

  @Post('products')
  @Roles('admin')
  createProduct(
    @CurrentUser() user: AuthenticatedUser,
    @Body(new ZodValidationPipe(createProductSchema)) body: CreateProductRequest,
  ) {
    return this.catalogService.createProduct(user.id, body);
  }

  @Get('customers')
  listCustomers() {
    return this.catalogService.listCustomers();
  }

  @Post('customers')
  @Roles('admin', 'supervisor')
  createCustomer(
    @CurrentUser() user: AuthenticatedUser,
    @Body(new ZodValidationPipe(createCustomerSchema)) body: CreateCustomerRequest,
  ) {
    return this.catalogService.createCustomer(user.id, body);
  }
}
