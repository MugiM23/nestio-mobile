import { ENV } from '@/config/env';
import { apiClient } from '@/services/api';
import { ApiError } from '@/services/api/errors';
import type { LoginRequest, LoginResponse, User } from './types';

const delay = (ms: number) => new Promise<void>(r => setTimeout(r, ms));

async function mockLogin({ email, password }: LoginRequest): Promise<LoginResponse> {
  await delay(800);
  if (password.length < 6) {
    throw new ApiError('Invalid email or password', 401);
  }
  const name = email.split('@')[0] ?? 'there';
  return {
    accessToken: `mock-token-${Date.now()}`,
    user: { id: 'mock-user', email, name },
  };
}

export const authService = {
  async login(payload: LoginRequest): Promise<LoginResponse> {
    if (ENV.USE_MOCK_AUTH) {
      return mockLogin(payload);
    }
    const { data } = await apiClient.post<LoginResponse>('/auth/login', payload);
    return data;
  },

  async me(): Promise<User> {
    const { data } = await apiClient.get<User>('/auth/me');
    return data;
  },

  async logout(): Promise<void> {
    if (ENV.USE_MOCK_AUTH) {
      return;
    }
    await apiClient.post('/auth/logout').catch(() => {
      // Logging out locally must succeed even if the server call fails.
    });
  },
};
