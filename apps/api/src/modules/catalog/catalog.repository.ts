import { Inject, Injectable } from '@nestjs/common';
import type {
  CreateCustomerRequest,
  CreateProductRequest,
  CreateWarehouseRequest,
} from '@repo/contracts';
import { DB_CLIENT } from '../../shared/database/database.module';
import type { DbClient } from '../../shared/database/kysely';

@Injectable()
export class CatalogRepository {
  constructor(@Inject(DB_CLIENT) private readonly db: DbClient) {}

  listWarehouses() {
    return this.db
      .selectFrom('warehouses')
      .select(['id', 'code', 'name', 'type'])
      .orderBy('id', 'asc')
      .execute();
  }

  createWarehouse(input: CreateWarehouseRequest) {
    return this.db
      .insertInto('warehouses')
      .values({
        code: input.code,
        name: input.name,
        type: input.type,
      })
      .returning(['id', 'code', 'name', 'type'])
      .executeTakeFirstOrThrow();
  }

  listProducts() {
    return this.db
      .selectFrom('products')
      .select(['id', 'sku', 'name', 'base_unit', 'is_active'])
      .orderBy('id', 'asc')
      .execute();
  }

  createProduct(input: CreateProductRequest) {
    return this.db
      .insertInto('products')
      .values({
        sku: input.sku,
        name: input.name,
        base_unit: input.base_unit,
        is_active: true,
      })
      .returning(['id', 'sku', 'name', 'base_unit', 'is_active'])
      .executeTakeFirstOrThrow();
  }

  listCustomers() {
    return this.db
      .selectFrom('customers')
      .select(['id', 'name', 'phone', 'address'])
      .orderBy('id', 'asc')
      .execute();
  }

  createCustomer(input: CreateCustomerRequest) {
    return this.db
      .insertInto('customers')
      .values({
        name: input.name,
        phone: input.phone ?? null,
        address: input.address ?? null,
      })
      .returning(['id', 'name', 'phone', 'address'])
      .executeTakeFirstOrThrow();
  }
}
