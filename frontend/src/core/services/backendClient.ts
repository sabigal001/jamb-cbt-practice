// Live Django REST API client.
// When NEXT_PUBLIC_API_URL is set, calls go to the Django backend (/api/v2/...).

const TOKEN_KEY = 'lambda_v2_jwt_access';

export function getApiBaseUrl(): string | null {
  const raw = process.env.NEXT_PUBLIC_API_URL?.trim();
  if (!raw) return null;
  const withProto = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
  return withProto.endsWith('/') ? withProto.slice(0, -1) : withProto;
}

export function getStoredAccessToken(): string | null {
  if (typeof window === 'undefined') return null;
  return window.localStorage.getItem(TOKEN_KEY);
}

export function setStoredAccessToken(token: string | null) {
  if (typeof window === 'undefined') return;
  if (token) {
    window.localStorage.setItem(TOKEN_KEY, token);
  } else {
    window.localStorage.removeItem(TOKEN_KEY);
  }
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
  withAuth = true
): Promise<T | null> {
  const base = getApiBaseUrl();
  if (!base) return null;

  const headers = new Headers(options.headers || {});
  if (!headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (withAuth) {
    const token = getStoredAccessToken();
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }
  }

  try {
    const res = await fetch(`${base}${path}`, {
      ...options,
      headers,
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export async function apiRequestStrict<T>(
  path: string,
  options: RequestInit = {},
  withAuth = true
): Promise<{ data?: T; error?: string; networkError?: boolean }> {
  const base = getApiBaseUrl();
  if (!base) return { networkError: true, error: 'Backend URL is not configured (NEXT_PUBLIC_API_URL).' };

  const headers = new Headers(options.headers || {});
  if (!headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (withAuth) {
    const token = getStoredAccessToken();
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }
  }

  try {
    const res = await fetch(`${base}${path}`, {
      ...options,
      headers,
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      return { error: json?.error || json?.detail || `Request failed (${res.status})` };
    }
    return { data: json as T };
  } catch {
    return { networkError: true, error: 'Unable to reach server. Check your connection or backend URL.' };
  }
}
