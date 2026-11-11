export const API_BASE_URL = import.meta.env.VITE_API_URL;
const DEBUG_API_DELAY_MS = Number(import.meta.env.VITE_DEBUG_API_DELAY_MS ?? 0);

type QueryParams = Record<string, string | number | boolean | null | undefined>;

type ApiFetchOptions = RequestInit & {
  params?: QueryParams;
  skipAuthRefresh?: boolean;
};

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

const buildUrl = (path: string, params?: QueryParams) => {
  const apiBaseUrl = new URL(
    `${API_BASE_URL.replace(/\/+$/, '')}/`,
    window.location.origin,
  );
  const url = new URL(path.replace(/^\/+/, ''), apiBaseUrl);

  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        url.searchParams.set(key, String(value));
      }
    });
  }

  return url.toString();
};

const delay = (milliseconds: number) =>
  new Promise((resolve) => setTimeout(resolve, milliseconds));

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

function rawFetch(path: string, options?: RequestInit, params?: QueryParams) {
  const isFormData = options?.body instanceof FormData;

  return fetch(buildUrl(path, params), {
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
  options?: ApiFetchOptions,
): Promise<T> {
  const { params, skipAuthRefresh, ...requestOptions } = options ?? {};

  if (
    import.meta.env.DEV &&
    Number.isFinite(DEBUG_API_DELAY_MS) &&
    DEBUG_API_DELAY_MS > 0
  ) {
    await delay(DEBUG_API_DELAY_MS);
  }

  let res = await rawFetch(path, requestOptions, params);

  if (res.status === 401 && !skipAuthRefresh) {
    try {
      await refreshAccessToken();
      res = await rawFetch(path, requestOptions, params);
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
