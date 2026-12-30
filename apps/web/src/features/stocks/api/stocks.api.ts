import { apiRequest } from '../../../shared/api/client';

export interface StockItem {
  batch_id: string;
  product_id: string;
  sku: string;
  product_name: string;
  base_unit: string;
  warehouse_id: string;
  warehouse_code: string;
  warehouse_name: string;
  warehouse_type: 'normal' | 'quarantine';
  batch_number: string;
  expiry_date: string;
  unit_cost: string;
  on_hand: string;
  reserved: string;
  available: string;
}

export function listStocks(): Promise<StockItem[]> {
  return apiRequest<StockItem[]>('/stocks');
}
