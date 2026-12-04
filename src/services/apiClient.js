/**
 * Shared HTTP client for JollyRx frontend services.
 * Uses VITE_API_BASE_URL in split frontend/backend deployments (e.g. Vercel + Render),
 * or relative `/api/*` paths when served via Vite dev proxy or same-origin Express.
 * Never place Zoho secrets in VITE_* variables.
 */

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '')
  .trim()
  .replace(/\/+$/, '');

const ADMIN_TOKEN_KEY = 'jollyrx_admin_session_token';

export function getStoredAdminToken() {
  try {
    return sessionStorage.getItem(ADMIN_TOKEN_KEY) || '';
  } catch {
    return '';
  }
}

export function setStoredAdminToken(token) {
  try {
    if (token) {
      sessionStorage.setItem(ADMIN_TOKEN_KEY, token);
    } else {
      sessionStorage.removeItem(ADMIN_TOKEN_KEY);
    }
  } catch {
    // Ignore storage errors in restricted environments
  }
}

export async function apiRequest(path, options = {}) {
  const { method = 'GET', body, requireAdmin = false } = options;

  const headers = {
    Accept: 'application/json',
  };

  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  if (requireAdmin) {
    const token = getStoredAdminToken();
    if (token) {
      headers['x-jollyrx-admin-token'] = token;
    }
  }

  const url = path.startsWith('http://') || path.startsWith('https://')
    ? path
    : `${API_BASE_URL}${path}`;

  let response;
  try {
    response = await fetch(url, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    const error = new Error(
      'Unable to reach the JollyRx backend API. Verify that the API server is running.'
    );
    error.status = 0;
    throw error;
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(data.error || `Request failed with status ${response.status}.`);
    error.status = response.status;
    error.fieldErrors = data.fieldErrors || null;
    throw error;
  }

  return data;
}
