import type { AuthUser, LoginRequest, LoginResponse } from '@repo/contracts';
import { apiRequest } from '../../../shared/api/client';

export function loginRequest(payload: LoginRequest): Promise<LoginResponse> {
  return apiRequest<LoginResponse>('/auth/login', {
    method: 'POST',
    body: payload,
  });
}

export function logoutRequest(): Promise<void> {
  return apiRequest<void>('/auth/logout', {
    method: 'POST',
  });
}

export function getMeRequest(): Promise<{ user: AuthUser }> {
  return apiRequest<{ user: AuthUser }>('/auth/me', {
    method: 'GET',
  });
}
