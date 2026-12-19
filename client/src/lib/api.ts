import type { Portfolio, PortfolioSummary, ResumeData, Theme } from './types';

export const API_URL = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000').replace(/\/$/, '');

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

type TokenGetter = () => Promise<string | null>;

const request = async <T>(path: string, init: RequestInit & { token?: string | null } = {}): Promise<T> => {
  const headers = new Headers(init.headers);
  if (init.token) headers.set('Authorization', `Bearer ${init.token}`);
  if (init.body && !(init.body instanceof FormData)) headers.set('Content-Type', 'application/json');

  let res: Response;
  try {
    res = await fetch(`${API_URL}/api/resume${path}`, { ...init, headers });
  } catch {
    throw new ApiError(0, 'Can’t reach the server. Check that the API is running and try again.');
  }
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(res.status, body.error || `Request failed (${res.status}).`);
  return body as T;
};

// ---------- public (server components) ----------

export const fetchPublicPortfolio = async (slug: string, track = true): Promise<Portfolio | null> => {
  try {
    const { portfolio } = await request<{ portfolio: Portfolio }>(
      `/portfolio/slug/${encodeURIComponent(slug)}${track ? '' : '?track=0'}`,
      { cache: 'no-store' }
    );
    return portfolio;
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
};

// ---------- authenticated (client components) ----------

export const createApi = (getToken: TokenGetter) => {
  const authed = async <T>(path: string, init: RequestInit = {}) =>
    request<T>(path, { ...init, token: await getToken() });
  const put = <T>(path: string, body: unknown) => authed<T>(path, { method: 'PUT', body: JSON.stringify(body) });

  return {
    list: () => authed<{ portfolios: PortfolioSummary[]; limit: number }>('/portfolios'),
    get: (id: string) => authed<{ portfolio: Portfolio }>(`/portfolio/${id}`),
    upload: (file: File) => {
      const form = new FormData();
      form.append('resume', file);
      return authed<{ portfolio: Portfolio }>('/upload', { method: 'POST', body: form });
    },
    saveData: (id: string, data: ResumeData) => put<{ portfolio: Portfolio }>(`/portfolio/${id}/data`, { data }),
    setTheme: (id: string, theme: Theme) => put<{ portfolio: Portfolio }>(`/portfolio/${id}/theme`, { theme }),
    setSlug: (id: string, slug: string) => put<{ portfolio: Portfolio }>(`/portfolio/${id}/slug`, { slug }),
    setDomain: (id: string, domain: string | null) =>
      put<{ portfolio: Portfolio; message: string }>(`/portfolio/${id}/domain`, { domain }),
    setPublished: (id: string, isPublished: boolean) =>
      put<{ portfolio: Portfolio }>(`/portfolio/${id}/publish`, { isPublished }),
    checkSlug: (slug: string) =>
      authed<{ available: boolean; reason?: string }>(`/slug-available/${encodeURIComponent(slug)}`),
    remove: (id: string) => authed<{ message: string }>(`/portfolio/${id}`, { method: 'DELETE' })
  };
};

export type Api = ReturnType<typeof createApi>;

export const appUrl = (slug: string) => {
  const domain = process.env.NEXT_PUBLIC_APP_DOMAIN || 'localhost:3000';
  const protocol = /^(localhost|127\.)/.test(domain) ? 'http' : 'https';
  return `${protocol}://${domain}/${slug}`;
};
