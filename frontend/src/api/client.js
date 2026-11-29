// All calls go to the same origin as the page: in development Vite forwards /api to the backend,
// in Docker nginx does. Same origin is what lets the HttpOnly auth cookie work without CORS tricks.

const XSRF_COOKIE = 'XSRF-TOKEN';
const XSRF_HEADER = 'X-XSRF-TOKEN';

/** Error from the API. status 0 means the server could not be reached. */
export class ApiError extends Error {
  constructor(status, problem) {
    super(problem?.detail ?? (status === 0 ? 'Network error' : `HTTP ${status}`));
    this.status = status;
    this.fieldErrors = problem?.errors ?? {};
  }
}

let onUnauthorized = () => {};

/** Called when a request gets 401, i.e. the login has expired. */
export function setUnauthorizedHandler(handler) {
  onUnauthorized = handler;
}

function readCookie(name) {
  const entry = document.cookie.split('; ').find((c) => c.startsWith(`${name}=`));
  return entry ? decodeURIComponent(entry.slice(name.length + 1)) : null;
}

let pendingCsrf = null;

/** Writes need the CSRF token; the backend hands it out as a readable cookie. */
async function ensureCsrfToken() {
  if (readCookie(XSRF_COOKIE)) return;
  pendingCsrf ??= fetch('/api/auth/csrf', { credentials: 'same-origin' }).finally(() => {
    pendingCsrf = null;
  });
  await pendingCsrf;
}

export async function request(method, path, body) {
  const headers = { Accept: 'application/json' };
  if (method !== 'GET') {
    await ensureCsrfToken();
    headers[XSRF_HEADER] = readCookie(XSRF_COOKIE) ?? '';
  }
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  let response;
  try {
    response = await fetch(path, {
      method,
      headers,
      credentials: 'same-origin',
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(0, null);
  }

  const data = response.status === 204 ? null : await response.json().catch(() => null);
  if (!response.ok) {
    if (response.status === 401 && !path.startsWith('/api/auth/')) {
      onUnauthorized();
    }
    throw new ApiError(response.status, data);
  }
  return data;
}
