import type { CreateReceiptRequest } from '@repo/contracts';
import { apiRequest } from '../../../shared/api/client';

export interface ReceiptResponse {
  document: {
    id: string;
    number: string;
    type: string;
    status: string;
    target_warehouse_id: string;
    posted_at: string;
  };
  operation_id: string;
  lines: Array<{
    lineId: string;
    batchId: string;
    batchNumber: string;
    qtyBase: string;
  }>;
}

export function createReceipt(
  payload: CreateReceiptRequest,
  idempotencyKey: string,
): Promise<ReceiptResponse> {
  return apiRequest<ReceiptResponse>('/documents/receipt', {
    method: 'POST',
    body: payload,
    idempotencyKey,
  });
}
