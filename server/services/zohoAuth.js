import { getZohoConfig, getZohoConfigStatus } from '../config/zohoConfig.js';

/**
 * Server-side Zoho OAuth 2.0 Token Manager (India Data Centre).
 *
 * Exchanges ZOHO_REFRESH_TOKEN at:
 *   POST {ZOHO_ACCOUNTS_BASE_URL}/oauth/v2/token
 *   (India default: https://accounts.zoho.in/oauth/v2/token)
 *
 * Minimum required OAuth scopes:
 *   - ZohoCreator.report.READ
 *   - ZohoCreator.form.CREATE
 *
 * Security: Access tokens are cached strictly in server memory and are NEVER
 * logged or returned in HTTP responses.
 */

let cachedAccessToken = null;
let cachedExpiresAt = 0;

export { getZohoConfigStatus };

export function invalidateZohoAccessToken() {
  cachedAccessToken = null;
  cachedExpiresAt = 0;
}

export async function getZohoAccessToken({ forceRefresh = false } = {}) {
  const status = getZohoConfigStatus();
  if (!status.oauthReady) {
    throw new Error(
      'Zoho OAuth 2.0 credentials are not configured. Set ZOHO_CLIENT_ID, ZOHO_CLIENT_SECRET, ZOHO_REFRESH_TOKEN, and ZOHO_ACCOUNTS_BASE_URL on the server.'
    );
  }

  const now = Date.now();
  if (!forceRefresh && cachedAccessToken && now < cachedExpiresAt - 60_000) {
    return cachedAccessToken;
  }

  const cfg = getZohoConfig();
  const params = new URLSearchParams({
    refresh_token: cfg.refreshToken,
    client_id: cfg.clientId,
    client_secret: cfg.clientSecret,
    grant_type: 'refresh_token',
  });

  const response = await fetch(`${cfg.accountsBaseUrl}/oauth/v2/token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: params.toString(),
  });

  const payload = await response.json().catch(() => ({}));

  if (!response.ok || payload.error || !payload.access_token) {
    invalidateZohoAccessToken();
    const reason = payload.error || `HTTP ${response.status}`;
    throw new Error(`Zoho OAuth token refresh failed (${reason}).`);
  }

  cachedAccessToken = payload.access_token;
  const expiresInSec = Number(payload.expires_in) || 3600;
  cachedExpiresAt = now + expiresInSec * 1000;
  return cachedAccessToken;
}
