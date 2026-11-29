import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiError, request } from './client';

function jsonResponse(status, body) {
  return new Response(body === undefined ? null : JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

function clearCookies() {
  document.cookie.split('; ').filter(Boolean).forEach((c) => {
    document.cookie = `${c.split('=')[0]}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/`;
  });
}

describe('api client', () => {
  beforeEach(clearCookies);
  afterEach(() => vi.unstubAllGlobals());

  it('copies the XSRF-TOKEN cookie into the header of a write', async () => {
    document.cookie = 'XSRF-TOKEN=abc123; path=/';
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse(201, { gameId: 'g1' }));
    vi.stubGlobal('fetch', fetchMock);

    await request('POST', '/api/games', { range: 'RANGE_2000_2030' });

    const [path, options] = fetchMock.mock.calls[0];
    expect(path).toBe('/api/games');
    expect(options.headers['X-XSRF-TOKEN']).toBe('abc123');
    expect(options.credentials).toBe('same-origin');
  });

  it('fetches the CSRF cookie first when it is missing', async () => {
    const fetchMock = vi.fn(async (path) => {
      if (path === '/api/auth/csrf') {
        document.cookie = 'XSRF-TOKEN=fresh; path=/';
        return new Response(null, { status: 204 });
      }
      return new Response(null, { status: 204 });
    });
    vi.stubGlobal('fetch', fetchMock);

    await request('POST', '/api/auth/logout');

    expect(fetchMock.mock.calls.map(([path]) => path)).toEqual(['/api/auth/csrf', '/api/auth/logout']);
    expect(fetchMock.mock.calls[1][1].headers['X-XSRF-TOKEN']).toBe('fresh');
  });

  it('does not send the CSRF header with a read', async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse(200, { entries: [] }));
    vi.stubGlobal('fetch', fetchMock);

    await request('GET', '/api/leaderboard');

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0][1].headers['X-XSRF-TOKEN']).toBeUndefined();
  });

  it('turns an error response into an ApiError with the field errors', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(
      jsonResponse(400, { detail: 'Validation failed', errors: { username: 'too short' } }),
    ));

    const error = await request('GET', '/api/me').catch((e) => e);

    expect(error).toBeInstanceOf(ApiError);
    expect(error.status).toBe(400);
    expect(error.fieldErrors.username).toBe('too short');
  });

  it('reports status 0 when the server cannot be reached', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));

    const error = await request('GET', '/api/me').catch((e) => e);

    expect(error.status).toBe(0);
  });
});
