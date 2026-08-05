const API_BASE_URL = import.meta.env.VITE_API_URL;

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
        if (!res.ok) throw new Error('Token refresh failed');
      })
      .finally(() => {
        refreshPromise = null;
      });
  }

  return refreshPromise;
}

function rawFetch(path: string, options?: RequestInit) {
  return fetch(buildUrl(path), {
    ...options,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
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
    throw new Error(errorData?.message || `Api error, status: ${res.status}`);
  }

  if (res.status === 204 || res.headers.get('content-length') === '0')
    return undefined as T;

  return res.json() as Promise<T>;
}
