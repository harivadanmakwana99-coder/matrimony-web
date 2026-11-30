import { config } from '@/config';
import { currentLanguage } from '@/i18n';
import {
  ERROR_CODES,
  type ApiErrorBody,
  type ApiSuccess,
  type AuthResponseDto,
  type ErrorCode,
  type PaginationMeta,
} from '@/shared';

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: ErrorCode,
    message: string,
    public readonly details: Array<{ path: string; message: string }> = [],
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

// ------------------------------------------------------------------ session state
// The access token lives in memory only (never localStorage) to limit XSS impact.
// The refresh token is an httpOnly cookie the JS can't read.

type SessionListener = (session: AuthResponseDto | null) => void;
let accessToken: string | null = null;
const listeners = new Set<SessionListener>();

export const session = {
  set(s: AuthResponseDto | null) {
    accessToken = s?.accessToken ?? null;
    listeners.forEach((l) => l(s));
  },
  subscribe(l: SessionListener): () => void {
    listeners.add(l);
    return () => {
      listeners.delete(l);
    };
  },
  hasToken: () => accessToken !== null,
};

// ------------------------------------------------------------------ requests

export interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  /** JSON-encoded, unless it is a FormData (multipart upload). */
  body?: unknown;
  /** attach bearer token and auto-refresh on expiry (default true) */
  auth?: boolean;
  signal?: AbortSignal;
}

async function rawFetch(path: string, opts: RequestOptions): Promise<Response> {
  const headers: Record<string, string> = {
    Accept: 'application/json',
    'Accept-Language': currentLanguage(),
    // Required by the API's CSRF check on cookie-authenticated endpoints.
    'X-Requested-With': 'XMLHttpRequest',
  };
  const isForm = typeof FormData !== 'undefined' && opts.body instanceof FormData;
  // For FormData the browser sets the multipart Content-Type (with boundary) itself.
  if (opts.body !== undefined && !isForm) headers['Content-Type'] = 'application/json';
  if (opts.auth !== false && accessToken) headers.Authorization = `Bearer ${accessToken}`;

  try {
    return await fetch(`${config.apiBaseUrl}${path}`, {
      method: opts.method ?? 'GET',
      headers,
      body: opts.body === undefined ? undefined : isForm ? (opts.body as FormData) : JSON.stringify(opts.body),
      credentials: 'include',
      signal: opts.signal,
    });
  } catch (err) {
    if ((err as Error).name === 'AbortError') throw err;
    throw new ApiError(0, 'NETWORK_ERROR' as ErrorCode, 'Network error');
  }
}

async function parseEnvelope<T>(res: Response): Promise<ApiSuccess<T>> {
  if (res.status === 204) return { data: undefined as T };
  const json = (await res.json().catch(() => null)) as (ApiSuccess<T> & Partial<ApiErrorBody>) | null;
  if (!res.ok) {
    const e = json?.error;
    throw new ApiError(res.status, e?.code ?? ERROR_CODES.INTERNAL_ERROR, e?.message ?? res.statusText, e?.details);
  }
  return json ?? { data: undefined as T };
}

async function parse<T>(res: Response): Promise<T> {
  return (await parseEnvelope<T>(res)).data;
}

async function send(path: string, opts: RequestOptions): Promise<Response> {
  let res = await rawFetch(path, opts);

  if (res.status === 401 && opts.auth !== false) {
    const body = (await res.clone().json().catch(() => null)) as ApiErrorBody | null;
    const code = body?.error.code;
    if (code === ERROR_CODES.TOKEN_EXPIRED || code === ERROR_CODES.UNAUTHENTICATED) {
      const refreshed = await refreshSession();
      if (refreshed) res = await rawFetch(path, opts);
    }
  }
  return res;
}

export async function api<T>(path: string, opts: RequestOptions = {}): Promise<T> {
  return parse<T>(await send(path, opts));
}

export interface Page<T> {
  items: T[];
  meta: PaginationMeta;
}

/** For paginated list endpoints: `{ data: T[], meta }` → `{ items, meta }`. */
export async function apiPage<T>(path: string, opts: RequestOptions = {}): Promise<Page<T>> {
  const env = await parseEnvelope<T[]>(await send(path, opts));
  const items = env.data ?? [];
  return { items, meta: env.meta ?? { page: 1, pageSize: items.length, total: items.length } };
}

type QueryValue = string | number | boolean | null | undefined;

/** Append a query string, skipping empty values. */
export function withQuery(path: string, params: Record<string, QueryValue> = {}): string {
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v === undefined || v === null || v === '') continue;
    qs.set(k, String(v));
  }
  const s = qs.toString();
  return s ? `${path}?${s}` : path;
}

// ------------------------------------------------------------------ refresh (single-flight)

let inflight: Promise<AuthResponseDto | null> | null = null;

async function doRefresh(attempt: number): Promise<AuthResponseDto | null> {
  const res = await rawFetch('/auth/refresh', { method: 'POST', auth: false });
  if (res.ok) return parse<AuthResponseDto>(res);
  // Another tab may have just rotated the cookie; the browser now holds the new
  // one, so a single delayed retry succeeds in that race.
  if (res.status === 401 && attempt === 0) {
    await new Promise((r) => setTimeout(r, 400));
    return doRefresh(1);
  }
  return null;
}

/** Exchange the refresh cookie for a new access token. Concurrent callers share one request. */
export function refreshSession(): Promise<AuthResponseDto | null> {
  inflight ??= doRefresh(0)
    .catch(() => null)
    .then((s) => {
      session.set(s);
      return s;
    })
    .finally(() => {
      inflight = null;
    });
  return inflight;
}
