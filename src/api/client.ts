const API_BASE_URL = import.meta.env.VITE_API_URL;

const buildUrl = (path: string) => {
  return `${API_BASE_URL.replace(/\/+$/, '')}/${path.replace(/^\/+/, '')}`;
};

export async function apiFetch<T>(
  path: string,
  options?: RequestInit,
): Promise<T> {
  const res = await fetch(buildUrl(path), {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => null);
    throw new Error(errorData?.message || `Api error, status: ${res.status}`);
  }

  if (res.status === 204 || res.headers.get('content-length') === '0')
    return undefined as T;

  return res.json() as Promise<T>;
}
