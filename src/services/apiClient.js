/**
 * Shared HTTP client for JollyRx frontend services.
 * All requests go to our server-side API (/api/*) so Zoho credentials and
 * confidential plant records never touch browser code or public responses.
 */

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

  let response;
  try {
    response = await fetch(path, {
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
