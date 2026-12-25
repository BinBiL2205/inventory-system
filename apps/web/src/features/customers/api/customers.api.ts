import type { CreateCustomerRequest } from '@repo/contracts';
import { apiRequest } from '../../../shared/api/client';

export interface CustomerItem {
  id: string;
  name: string;
  phone: string | null;
  address: string | null;
}

export function listCustomers(): Promise<CustomerItem[]> {
  return apiRequest<CustomerItem[]>('/customers');
}

export function createCustomer(payload: CreateCustomerRequest): Promise<CustomerItem> {
  return apiRequest<CustomerItem>('/customers', { method: 'POST', body: payload });
}
