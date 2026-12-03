const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

export type ApiError = {
  success: false;
  message: string;
  code?: string;
  errors?: Record<string, string[] | undefined>;
};

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;
  const headers = new Headers(options.headers || {});
  headers.set('Content-Type', 'application/json');
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const err = data as ApiError;
    throw new Error(err.message || 'Request failed');
  }

  return data as T;
}
