import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { api, apiPage, refreshSession, session, withQuery } from './apiClient';

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

const authResponse = (token: string) => ({
  data: {
    accessToken: token,
    accessTokenExpiresAt: new Date().toISOString(),
    user: { id: 'u1', fullName: 'A', email: 'a@b.c', mobile: '+911', roles: ['USER'], status: 'ACTIVE', preferredLanguage: 'gu', emailVerified: true, mobileVerified: true, createdAt: '' },
  },
});

describe('apiClient', () => {
  const fetchMock = vi.fn();
  beforeEach(() => {
    vi.stubGlobal('fetch', fetchMock);
    fetchMock.mockReset();
    session.set(null);
  });
  afterEach(() => vi.unstubAllGlobals());

  it('sends CSRF + language headers and includes credentials', async () => {
    fetchMock.mockResolvedValueOnce(json(200, { data: { ok: true } }));
    await api('/x');
    const [, init] = fetchMock.mock.calls[0]!;
    expect(init.credentials).toBe('include');
    expect(init.headers['X-Requested-With']).toBe('XMLHttpRequest');
    expect(init.headers['Accept-Language']).toBe('gu');
  });

  it('refreshes once on TOKEN_EXPIRED and retries the original request with the new token', async () => {
    session.set(authResponse('old').data as never);
    fetchMock
      .mockResolvedValueOnce(json(401, { error: { code: 'TOKEN_EXPIRED', message: '' } }))
      .mockResolvedValueOnce(json(200, authResponse('new')))
      .mockResolvedValueOnce(json(200, { data: { value: 42 } }));

    await expect(api<{ value: number }>('/thing')).resolves.toEqual({ value: 42 });
    expect(fetchMock.mock.calls[1]![0]).toMatch(/\/auth\/refresh$/);
    expect(fetchMock.mock.calls[2]![1].headers.Authorization).toBe('Bearer new');
  });

  it('dedupes concurrent refreshes into a single request', async () => {
    fetchMock.mockResolvedValue(json(200, authResponse('t')));
    await Promise.all([refreshSession(), refreshSession(), refreshSession()]);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('surfaces API error codes', async () => {
    fetchMock.mockResolvedValueOnce(json(409, { error: { code: 'EMAIL_TAKEN', message: 'x' } }));
    await expect(api('/auth/register', { method: 'POST', body: {}, auth: false })).rejects.toMatchObject({
      status: 409,
      code: 'EMAIL_TAKEN',
    });
  });
});

describe('apiClient extensions', () => {
  const fetchMock = vi.fn();
  beforeEach(() => {
    vi.stubGlobal('fetch', fetchMock);
    fetchMock.mockReset();
    session.set(null);
  });
  afterEach(() => vi.unstubAllGlobals());

  it('sends FormData as-is without a JSON Content-Type', async () => {
    fetchMock.mockResolvedValueOnce(json(200, { data: { ok: true } }));
    const fd = new FormData();
    fd.append('file', new Blob(['x'], { type: 'image/png' }), 'a.png');
    await api('/profile/me/photos', { method: 'POST', body: fd });
    const [, init] = fetchMock.mock.calls[0]!;
    expect(init.body).toBe(fd);
    expect(init.headers['Content-Type']).toBeUndefined();
  });

  it('apiPage returns items and meta', async () => {
    fetchMock.mockResolvedValueOnce(json(200, { data: [{ id: 1 }], meta: { page: 2, pageSize: 12, total: 13 } }));
    await expect(apiPage<{ id: number }>('/profiles')).resolves.toEqual({
      items: [{ id: 1 }],
      meta: { page: 2, pageSize: 12, total: 13 },
    });
  });

  it('withQuery skips empty values', () => {
    expect(withQuery('/x', { a: 1, b: '', c: undefined, d: null, e: 'gu' })).toBe('/x?a=1&e=gu');
    expect(withQuery('/x', {})).toBe('/x');
  });
});
