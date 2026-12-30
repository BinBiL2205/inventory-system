import type { MovementType } from '@repo/contracts';
import { apiRequest } from '../../../shared/api/client';

export interface StockMovementItem {
  id: string;
  operation_id: string;
  movement_type: MovementType;
  qty_delta: string;
  created_at: string;
  sku: string;
  product_name: string;
  base_unit: string;
  batch_number: string;
  warehouse_code: string;
  created_by_email: string;
}

export function listMovements(): Promise<StockMovementItem[]> {
  return apiRequest<StockMovementItem[]>('/stock-movements');
}
