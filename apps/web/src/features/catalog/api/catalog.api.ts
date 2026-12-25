import type { CreateProductRequest, CreateWarehouseRequest, WarehouseType } from '@repo/contracts';
import { apiRequest } from '../../../shared/api/client';

export interface WarehouseItem {
  id: string;
  code: string;
  name: string;
  type: WarehouseType;
}

export interface ProductItem {
  id: string;
  sku: string;
  name: string;
  base_unit: string;
  is_active: boolean;
}

export function listWarehouses(): Promise<WarehouseItem[]> {
  return apiRequest<WarehouseItem[]>('/warehouses');
}

export function createWarehouse(payload: CreateWarehouseRequest): Promise<WarehouseItem> {
  return apiRequest<WarehouseItem>('/warehouses', { method: 'POST', body: payload });
}

export function listProducts(): Promise<ProductItem[]> {
  return apiRequest<ProductItem[]>('/products');
}

export function createProduct(payload: CreateProductRequest): Promise<ProductItem> {
  return apiRequest<ProductItem>('/products', { method: 'POST', body: payload });
}
