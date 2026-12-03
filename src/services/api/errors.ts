import { isAxiosError } from 'axios';

/** Normalised error thrown by every API call. */
export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number | null,
    public readonly data?: unknown,
  ) {
    super(message);
    this.name = 'ApiError';
  }

  get isNetworkError() {
    return this.status === null;
  }
}

export function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) {
    return error;
  }
  if (isAxiosError(error)) {
    const status = error.response?.status ?? null;
    const data = error.response?.data as { message?: string } | undefined;
    const message =
      data?.message ??
      (status === null
        ? 'Unable to reach the server. Check your connection.'
        : `Request failed (${status})`);
    return new ApiError(message, status, error.response?.data);
  }
  return new ApiError(
    error instanceof Error ? error.message : 'Something went wrong',
    null,
  );
}
