import { STORAGE_KEYS } from '#/lib/storage-keys';

const API_BASE_URL = import.meta.env.VITE_API_URL;

const buildUrl = (path: string) => {
  return `${API_BASE_URL.replace(/\/+$/, '')}/${path.replace(/^\/+/, '')}`;
};

let refreshPromise: Promise<string> | null = null;

export function refreshAccessToken() {
  if (!refreshPromise) {
    refreshPromise = fetch(buildUrl('/auth/refresh'), {
      method: 'POST',
      credentials: 'include',
    })
      .then(async (res) => {
        if (!res.ok) throw new Error('Token refresh failed');
        const data = await res.json();
        localStorage.setItem(STORAGE_KEYS.accessToken, data.accessToken);
        return data.accessToken as string;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }

  return refreshPromise;
}

function fetchWithToken(path: string, options?: RequestInit) {
  const token = localStorage.getItem(STORAGE_KEYS.accessToken);

  return fetch(buildUrl(path), {
    ...options,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options?.headers,
    },
  });
}

export async function apiFetch<T>(
  path: string,
  options?: RequestInit,
): Promise<T> {
  let res = await fetchWithToken(path, options);

  if (res.status === 401 && path !== '/auth/refresh') {
    try {
      await refreshAccessToken();
      res = await fetchWithToken(path, options);
    } catch {
      localStorage.removeItem(STORAGE_KEYS.accessToken);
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
