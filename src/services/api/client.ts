import axios, { type InternalAxiosRequestConfig } from 'axios';
import { ENV } from '@/config/env';
import { toApiError } from './errors';
import { tokenStorage } from './token-storage';

/**
 * The single shared axios instance for the Nestio API.
 * Import this everywhere — never call `axios.get(...)` directly.
 */
export const apiClient = axios.create({
  baseURL: ENV.API_BASE_URL,
  timeout: ENV.API_TIMEOUT_MS,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
});

/* ── Request: attach bearer token ─────────────────────────────────────────── */
apiClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = tokenStorage.get();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

/* ── Response: normalise errors, handle 401 ───────────────────────────────── */
type UnauthorizedHandler = () => void;
let onUnauthorized: UnauthorizedHandler | null = null;

/**
 * Registered by AuthProvider so an expired/invalid token signs the user out
 * (which flips React Navigation back to the Auth stack).
 */
export function setUnauthorizedHandler(handler: UnauthorizedHandler | null) {
  onUnauthorized = handler;
}

apiClient.interceptors.response.use(
  response => response,
  error => {
    const apiError = toApiError(error);
    if (apiError.status === 401 && tokenStorage.get()) {
      onUnauthorized?.();
    }
    return Promise.reject(apiError);
  },
);
