import { Inject, Injectable } from '@nestjs/common';
import type {
  CreateCustomerRequest,
  CreateProductRequest,
  CreateWarehouseRequest,
} from '@repo/contracts';
import { AuditLoggerService } from '../../shared/audit/audit-logger.service';
import { DB_CLIENT } from '../../shared/database/database.module';
import type { DbClient } from '../../shared/database/kysely';
import { CatalogRepository } from './catalog.repository';

@Injectable()
export class CatalogService {
  constructor(
    @Inject(DB_CLIENT) private readonly db: DbClient,
    private readonly catalogRepository: CatalogRepository,
    private readonly auditLogger: AuditLoggerService,
  ) {}

  listWarehouses() {
    return this.catalogRepository.listWarehouses();
  }

  async createWarehouse(actorId: string, input: CreateWarehouseRequest) {
    const created = await this.catalogRepository.createWarehouse(input);
    await this.auditLogger.log(this.db, {
      actorId,
      action: 'warehouse.create',
      entity: 'warehouses',
      entityId: created.id,
      after: created,
    });
    return created;
  }

  listProducts() {
    return this.catalogRepository.listProducts();
  }

  async createProduct(actorId: string, input: CreateProductRequest) {
    const created = await this.catalogRepository.createProduct(input);
    await this.auditLogger.log(this.db, {
      actorId,
      action: 'product.create',
      entity: 'products',
      entityId: created.id,
      after: created,
    });
    return created;
  }

  listCustomers() {
    return this.catalogRepository.listCustomers();
  }

  async createCustomer(actorId: string, input: CreateCustomerRequest) {
    const created = await this.catalogRepository.createCustomer(input);
    await this.auditLogger.log(this.db, {
      actorId,
      action: 'customer.create',
      entity: 'customers',
      entityId: created.id,
      after: created,
    });
    return created;
  }
}
