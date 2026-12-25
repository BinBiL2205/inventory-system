import { z } from 'zod';

export const warehouseTypeSchema = z.enum(['normal', 'quarantine']);
export type WarehouseType = z.infer<typeof warehouseTypeSchema>;

export const createWarehouseSchema = z.object({
  code: z.string().trim().min(2).max(32),
  name: z.string().trim().min(2).max(120),
  type: warehouseTypeSchema.default('normal'),
});
export type CreateWarehouseRequest = z.infer<typeof createWarehouseSchema>;

export const createProductSchema = z.object({
  sku: z.string().trim().min(2).max(64),
  name: z.string().trim().min(2).max(160),
  base_unit: z.string().trim().min(1).max(32),
});
export type CreateProductRequest = z.infer<typeof createProductSchema>;

export const createCustomerSchema = z.object({
  name: z.string().trim().min(2).max(160),
  phone: z.string().trim().max(40).optional(),
  address: z.string().trim().max(300).optional(),
});
export type CreateCustomerRequest = z.infer<typeof createCustomerSchema>;
