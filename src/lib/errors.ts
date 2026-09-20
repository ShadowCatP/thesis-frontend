import { ApiError } from '#/api/client';

export const getErrorMessage = (
  error: unknown,
  fallback = 'Something went wrong',
) => {
  if (error instanceof ApiError || error instanceof Error) return error.message;
  if (typeof error === 'string') return error;

  return fallback;
};
