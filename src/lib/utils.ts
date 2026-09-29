export { cn } from 'cn';

export function getErrorMessage(
  error: unknown,
  fallback = 'Something went wrong',
): string | null {
  if (error == null) return null;
  if (typeof error === 'string') return error;

  if (typeof error === 'object' && 'message' in error) {
    return String(error.message);
  }

  return fallback;
}

export function toFormData(data: object): FormData {
  const formData = new FormData();

  for (const [key, value] of Object.entries(data)) {
    if (value === undefined || value === null) continue;
    formData.append(key, value instanceof Blob ? value : String(value));
  }

  return formData;
}

export function getUsernameFallbackText(username?: string) {
  return username ? username.slice(0, 2).toUpperCase() : 'USER';
}
