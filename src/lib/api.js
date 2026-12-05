/**
 * Thin fetch wrapper for the AtmosMonitor backend API.
 *
 * Authentication is Sanctum's cookie session: the SPA and the API are served
 * from the same site (the gateway in production, the Vite proxy in development),
 * so the browser sends the session cookie automatically. Unsafe requests echo the
 * XSRF-TOKEN cookie back in the X-XSRF-TOKEN header.
 */

const API_PREFIX = '/api/v1';

export class ApiError extends Error {
    constructor(status, body) {
        super(body?.message || `Request failed with status ${status}`);
        this.name = 'ApiError';
        this.status = status;
        /** Laravel validation errors, flattened to the first message per field. */
        this.errors = Object.fromEntries(Object.entries(body?.errors ?? {}).map(([field, messages]) => [field, [].concat(messages)[0]]));
    }
}

function readXsrfToken() {
    const match = document.cookie.match(/(?:^|;\s*)XSRF-TOKEN=([^;]*)/);
    return match ? decodeURIComponent(match[1]) : null;
}

/** Ask the backend to set the XSRF-TOKEN cookie (and start a session). */
export async function ensureCsrfCookie(force = false) {
    if (force || !readXsrfToken()) {
        await fetch('/sanctum/csrf-cookie', { credentials: 'same-origin', headers: { Accept: 'application/json' } });
    }
}

/**
 * @param {string} path Path below /api/v1, e.g. "/site/overview".
 * @param {{ method?: string, body?: unknown, signal?: AbortSignal }} [options]
 */
export async function api(path, { method = 'GET', body, signal } = {}, retried = false) {
    const unsafe = method !== 'GET' && method !== 'HEAD';

    if (unsafe) {
        await ensureCsrfCookie();
    }

    const headers = { Accept: 'application/json', 'X-Requested-With': 'XMLHttpRequest' };
    if (body !== undefined) headers['Content-Type'] = 'application/json';
    if (unsafe) headers['X-XSRF-TOKEN'] = readXsrfToken() ?? '';

    const response = await fetch(`${API_PREFIX}${path}`, {
        method,
        headers,
        signal,
        credentials: 'same-origin',
        body: body === undefined ? undefined : JSON.stringify(body),
    });

    // 419: the CSRF token expired with the session. Refresh it once and retry.
    if (response.status === 419 && unsafe && !retried) {
        await ensureCsrfCookie(true);
        return api(path, { method, body, signal }, true);
    }

    if (response.status === 204) {
        return null;
    }

    const data = await response.json().catch(() => null);

    if (!response.ok) {
        throw new ApiError(response.status, data);
    }

    return data;
}
