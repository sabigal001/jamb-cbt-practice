// Production Django REST API client with automatic JWT refresh support.

const TOKEN_KEY = 'lambda_v2_jwt_access';
const REFRESH_KEY = 'lambda_v2_jwt_refresh';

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

export function getStoredRefreshToken(): string | null {
  if (typeof window === 'undefined') return null;
  return window.localStorage.getItem(REFRESH_KEY);
}

export function setStoredAccessToken(token: string | null) {
  if (typeof window === 'undefined') return;
  if (token) {
    window.localStorage.setItem(TOKEN_KEY, token);
  } else {
    window.localStorage.removeItem(TOKEN_KEY);
  }
}

export function setStoredTokens(access: string | null, refresh?: string | null) {
  setStoredAccessToken(access);
  if (typeof window === 'undefined') return;
  if (refresh) {
    window.localStorage.setItem(REFRESH_KEY, refresh);
  } else if (access === null) {
    window.localStorage.removeItem(REFRESH_KEY);
  }
}

async function tryRefreshToken(): Promise<string | null> {
  const base = getApiBaseUrl();
  const refresh = getStoredRefreshToken();
  if (!base || !refresh) return null;

  try {
    const res = await fetch(`${base}/api/token/refresh/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh }),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { access?: string; refresh?: string };
    if (data.access) {
      setStoredTokens(data.access, data.refresh);
      return data.access;
    }
    return null;
  } catch {
    return null;
  }
}

async function executeFetch(
  base: string,
  path: string,
  options: RequestInit,
  withAuth: boolean,
  overrideToken?: string | null
): Promise<Response> {
  const headers = new Headers(options.headers || {});
  if (!headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (withAuth) {
    const token = overrideToken ?? getStoredAccessToken();
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }
  }
  return fetch(`${base}${path}`, {
    ...options,
    headers,
  });
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
  withAuth = true
): Promise<T | null> {
  const base = getApiBaseUrl();
  if (!base) return null;

  try {
    let res = await executeFetch(base, path, options, withAuth);
    if (res.status === 401 && withAuth && getStoredRefreshToken()) {
      const fresh = await tryRefreshToken();
      if (fresh) {
        res = await executeFetch(base, path, options, withAuth, fresh);
      }
    }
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
): Promise<{ data?: T; error?: string; networkError?: boolean; status?: number }> {
  const base = getApiBaseUrl();
  if (!base) {
    return {
      networkError: true,
      error: 'Backend URL is not configured (NEXT_PUBLIC_API_URL).',
    };
  }

  try {
    let res = await executeFetch(base, path, options, withAuth);
    if (res.status === 401 && withAuth && getStoredRefreshToken()) {
      const fresh = await tryRefreshToken();
      if (fresh) {
        res = await executeFetch(base, path, options, withAuth, fresh);
      }
    }
    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      return {
        status: res.status,
        error: json?.error || json?.detail || `Request failed (${res.status})`,
      };
    }
    return { data: json as T, status: res.status };
  } catch {
    return {
      networkError: true,
      error: 'Unable to reach server. Check your connection or backend URL.',
    };
  }
}
