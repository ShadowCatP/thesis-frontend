const API_BASE_URL = import.meta.env.VITE_API_URL;

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly details?: unknown,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

const buildUrl = (path: string) => {
  return `${API_BASE_URL.replace(/\/+$/, '')}/${path.replace(/^\/+/, '')}`;
};

let refreshPromise: Promise<void> | null = null;

export function refreshAccessToken() {
  if (!refreshPromise) {
    refreshPromise = fetch(buildUrl('/auth/refresh'), {
      method: 'POST',
      credentials: 'include',
    })
      .then(async (res) => {
        if (!res.ok) throw new ApiError('Token refresh failed', res.status);
      })
      .finally(() => {
        refreshPromise = null;
      });
  }

  return refreshPromise;
}

function rawFetch(path: string, options?: RequestInit) {
  const isFormData = options?.body instanceof FormData;

  return fetch(buildUrl(path), {
    ...options,
    credentials: 'include',
    headers: {
      ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
      ...options?.headers,
    },
  });
}

export async function apiFetch<T = void>(
  path: string,
  options?: RequestInit,
): Promise<T> {
  let res = await rawFetch(path, options);

  if (res.status === 401 && path !== '/auth/refresh') {
    try {
      await refreshAccessToken();
      res = await rawFetch(path, options);
    } catch {
      throw new Error('Session Expired');
    }
  }

  if (!res.ok) {
    const errorData = await res.json().catch(() => null);
    const message = errorData?.message;
    const normalizedMessage = Array.isArray(message)
      ? message.join(', ')
      : typeof message === 'string'
        ? message
        : `Api error, status: ${res.status}`;

    throw new ApiError(normalizedMessage, res.status, errorData);
  }

  if (res.status === 204 || res.headers.get('content-length') === '0')
    return undefined as T;

  return res.json() as Promise<T>;
}
