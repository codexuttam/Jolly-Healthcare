/**
 * Server-side Zoho OAuth 2.0 Token Manager.
 *
 * Uses the standard Zoho OAuth 2.0 refresh_token grant against:
 *   POST {ZOHO_ACCOUNTS_DOMAIN}/oauth/v2/token
 *
 * All credentials remain strictly in server-side environment variables.
 * Never call this module from the browser or expose its values to frontend code.
 */

let cachedAccessToken = null;
let cachedExpiresAt = 0;

export function getZohoConfigStatus() {
  const mode =
    process.env.ZOHO_INTEGRATION_MODE === 'zoho-live' ? 'zoho-live' : 'local-demo';

  const envChecks = {
    ZOHO_ACCOUNTS_DOMAIN: Boolean(process.env.ZOHO_ACCOUNTS_DOMAIN),
    ZOHO_CLIENT_ID: Boolean(process.env.ZOHO_CLIENT_ID),
    ZOHO_CLIENT_SECRET: Boolean(process.env.ZOHO_CLIENT_SECRET),
    ZOHO_REFRESH_TOKEN: Boolean(process.env.ZOHO_REFRESH_TOKEN),
    ZOHO_CREATOR_API_DOMAIN: Boolean(process.env.ZOHO_CREATOR_API_DOMAIN),
    ZOHO_CREATOR_ACCOUNT_OWNER: Boolean(process.env.ZOHO_CREATOR_ACCOUNT_OWNER),
    ZOHO_CREATOR_APP_LINK_NAME: Boolean(process.env.ZOHO_CREATOR_APP_LINK_NAME),
    ZOHO_COMMERCE_API_DOMAIN: Boolean(process.env.ZOHO_COMMERCE_API_DOMAIN),
    ZOHO_COMMERCE_ORG_ID: Boolean(process.env.ZOHO_COMMERCE_ORG_ID),
  };

  const oauthReady =
    envChecks.ZOHO_ACCOUNTS_DOMAIN &&
    envChecks.ZOHO_CLIENT_ID &&
    envChecks.ZOHO_CLIENT_SECRET &&
    envChecks.ZOHO_REFRESH_TOKEN;

  const creatorReady =
    oauthReady &&
    envChecks.ZOHO_CREATOR_API_DOMAIN &&
    envChecks.ZOHO_CREATOR_ACCOUNT_OWNER &&
    envChecks.ZOHO_CREATOR_APP_LINK_NAME;

  const commerceReady =
    oauthReady &&
    envChecks.ZOHO_COMMERCE_API_DOMAIN &&
    envChecks.ZOHO_COMMERCE_ORG_ID;

  return {
    requestedMode: mode,
    activeMode: mode === 'zoho-live' && creatorReady ? 'zoho-live' : 'local-demo',
    oauthReady,
    creatorReady,
    commerceReady,
    envChecks,
  };
}

export async function getZohoAccessToken() {
  const status = getZohoConfigStatus();
  if (!status.oauthReady) {
    throw new Error(
      'Zoho OAuth 2.0 credentials are not configured. Set ZOHO_ACCOUNTS_DOMAIN, ZOHO_CLIENT_ID, ZOHO_CLIENT_SECRET, and ZOHO_REFRESH_TOKEN on the server.'
    );
  }

  const now = Date.now();
  if (cachedAccessToken && now < cachedExpiresAt - 60_000) {
    return cachedAccessToken;
  }

  const domain = process.env.ZOHO_ACCOUNTS_DOMAIN.replace(/\/+$/, '');
  const params = new URLSearchParams({
    refresh_token: process.env.ZOHO_REFRESH_TOKEN,
    client_id: process.env.ZOHO_CLIENT_ID,
    client_secret: process.env.ZOHO_CLIENT_SECRET,
    grant_type: 'refresh_token',
  });

  const response = await fetch(`${domain}/oauth/v2/token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: params.toString(),
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Zoho OAuth token refresh failed (${response.status}): ${body}`);
  }

  const payload = await response.json();
  if (!payload.access_token) {
    throw new Error('Zoho OAuth response did not include an access_token.');
  }

  cachedAccessToken = payload.access_token;
  const expiresInMs = (Number(payload.expires_in) || 3600) * 1000;
  cachedExpiresAt = now + expiresInMs;
  return cachedAccessToken;
}
