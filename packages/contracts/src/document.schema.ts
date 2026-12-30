import { z } from 'zod';
import { decimalStringSchema, positiveDecimalStringSchema } from './common.schema';

export const documentTypeSchema = z.enum(['receipt', 'issue', 'transfer', 'adjustment', 'opname']);
export type DocumentType = z.infer<typeof documentTypeSchema>;

export const documentStatusSchema = z.enum(['draft', 'posted', 'in_transit', 'completed', 'cancelled']);
export type DocumentStatus = z.infer<typeof documentStatusSchema>;

export const createReceiptSchema = z.object({
  target_warehouse_id: z.string().min(1, 'Gudang tujuan wajib dipilih'),
  reason: z.string().trim().max(300).optional(),
  lines: z
    .array(
      z.object({
        product_id: z.string().min(1, 'Produk wajib dipilih'),
        batch_number: z.string().trim().min(1, 'Nomor batch wajib diisi').max(80),
        expiry_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Format tanggal harus YYYY-MM-DD'),
        unit_cost: decimalStringSchema,
        qty: positiveDecimalStringSchema,
        unit: z.string().trim().min(1).max(32),
        factor: positiveDecimalStringSchema.default('1.0000'),
      }),
    )
    .min(1, 'Minimal 1 baris barang masuk'),
});
export type CreateReceiptRequest = z.infer<typeof createReceiptSchema>;

export const createIssueSchema = z.object({
  source_warehouse_id: z.string().min(1, 'Gudang asal wajib dipilih'),
  reason: z.string().trim().min(1, 'Alasan barang keluar wajib diisi').max(300),
  lines: z
    .array(
      z.object({
        product_id: z.string().min(1, 'Produk wajib dipilih'),
        qty: positiveDecimalStringSchema,
        unit: z.string().trim().min(1).max(32),
        factor: positiveDecimalStringSchema.default('1.0000'),
      }),
    )
    .min(1, 'Minimal 1 baris barang keluar'),
});
export type CreateIssueRequest = z.infer<typeof createIssueSchema>;
