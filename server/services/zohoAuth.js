import crypto from 'node:crypto';
import fs from 'node:fs';
import {
  getZohoConfig,
  getZohoConfigStatus as computeConfigStatus,
  REQUIRED_ZOHO_SCOPES,
  ROOT_ENV_PATH,
} from '../config/zohoConfig.js';

/**
 * Server-side Zoho OAuth 2.0 Authorization Code & Refresh Token Service
 * Data Centre: India (https://accounts.zoho.in)
 *
 * Scopes requested:
 *   - ZohoCreator.report.READ
 *   - ZohoCreator.form.CREATE
 *   - ZohoCreator.meta.application.READ
 *
 * Security:
 *   - OAuth state tokens are single-use with a 10-minute TTL.
 *   - Access & refresh tokens remain strictly in server memory / server .env.
 *   - Never log or serialize raw tokens or client secrets to clients.
 */

const STATE_TTL_MS = 10 * 60 * 1000;
const pendingStates = new Map();

let cachedAccessToken = null;
let cachedExpiresAt = 0;
let runtimeRefreshToken = null;

function pruneExpiredStates() {
  const now = Date.now();
  for (const [state, expiresAt] of pendingStates.entries()) {
    if (expiresAt <= now) {
      pendingStates.delete(state);
    }
  }
}

export function getZohoConfigStatus() {
  return computeConfigStatus({
    hasRuntimeRefreshToken: Boolean(runtimeRefreshToken),
  });
}

export function getEffectiveRefreshToken() {
  const cfg = getZohoConfig();
  return cfg.refreshToken || runtimeRefreshToken || '';
}

export function buildZohoAuthUrl() {
  const cfg = getZohoConfig();
  if (!cfg.clientId || !cfg.clientSecret) {
    throw new Error(
      'Missing ZOHO_CLIENT_ID or ZOHO_CLIENT_SECRET in server environment variables.'
    );
  }

  pruneExpiredStates();
  const state = crypto.randomBytes(24).toString('hex');
  pendingStates.set(state, Date.now() + STATE_TTL_MS);

  const params = new URLSearchParams({
    scope: REQUIRED_ZOHO_SCOPES.join(','),
    client_id: cfg.clientId,
    response_type: 'code',
    access_type: 'offline',
    prompt: 'consent',
    redirect_uri: cfg.redirectUri,
    state,
  });

  return `${cfg.accountsBaseUrl}/oauth/v2/auth?${params.toString()}`;
}

export function verifyAndConsumeOAuthState(state) {
  pruneExpiredStates();
  if (!state || typeof state !== 'string') return false;
  const expiresAt = pendingStates.get(state);
  if (!expiresAt) return false;
  pendingStates.delete(state);
  return expiresAt > Date.now();
}

function persistRefreshTokenToEnv(refreshToken) {
  try {
    if (!fs.existsSync(ROOT_ENV_PATH)) return false;

    const current = fs.readFileSync(ROOT_ENV_PATH, 'utf8');
    const lineRegex = /^ZOHO_REFRESH_TOKEN=.*$/m;
    const updated = lineRegex.test(current)
      ? current.replace(lineRegex, `ZOHO_REFRESH_TOKEN=${refreshToken}`)
      : `${current.replace(/\s*$/, '')}\nZOHO_REFRESH_TOKEN=${refreshToken}\n`;

    fs.writeFileSync(ROOT_ENV_PATH, updated, 'utf8');
    process.env.ZOHO_REFRESH_TOKEN = refreshToken;
    return true;
  } catch {
    return false;
  }
}

export async function exchangeAuthorizationCode(code) {
  const cfg = getZohoConfig();
  if (!cfg.clientId || !cfg.clientSecret) {
    throw new Error(
      'Missing ZOHO_CLIENT_ID or ZOHO_CLIENT_SECRET in server environment variables.'
    );
  }

  const params = new URLSearchParams({
    grant_type: 'authorization_code',
    client_id: cfg.clientId,
    client_secret: cfg.clientSecret,
    redirect_uri: cfg.redirectUri,
    code,
  });

  const response = await fetch(`${cfg.accountsBaseUrl}/oauth/v2/token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: params.toString(),
  });

  const payload = await response.json().catch(() => ({}));

  if (!response.ok || payload.error || !payload.access_token) {
    const reason = payload.error || `HTTP ${response.status}`;
    throw new Error(`Zoho OAuth code exchange failed (${reason}).`);
  }

  const now = Date.now();
  cachedAccessToken = payload.access_token;
  const expiresInSec = Number(payload.expires_in) || 3600;
  cachedExpiresAt = now + expiresInSec * 1000;

  let persistedToEnv = false;
  if (payload.refresh_token) {
    runtimeRefreshToken = payload.refresh_token;
    persistedToEnv = persistRefreshTokenToEnv(payload.refresh_token);
  }

  return {
    authorized: true,
    hasAccessToken: Boolean(cachedAccessToken),
    hasRefreshToken: Boolean(getEffectiveRefreshToken()),
    receivedNewRefreshToken: Boolean(payload.refresh_token),
    refreshTokenPersistedToEnv: persistedToEnv,
    expiresInSeconds: expiresInSec,
    apiDomain: payload.api_domain || cfg.apiBaseUrl,
    scopes: REQUIRED_ZOHO_SCOPES,
  };
}

export function invalidateZohoAccessToken() {
  cachedAccessToken = null;
  cachedExpiresAt = 0;
}

export async function getZohoAccessToken({ forceRefresh = false } = {}) {
  const now = Date.now();
  if (!forceRefresh && cachedAccessToken && now < cachedExpiresAt - 60_000) {
    return cachedAccessToken;
  }

  const cfg = getZohoConfig();
  const refreshToken = getEffectiveRefreshToken();
  if (!cfg.clientId || !cfg.clientSecret || !refreshToken) {
    throw new Error(
      'Zoho OAuth 2.0 is not authorized yet. Visit GET /api/zoho/auth or set ZOHO_REFRESH_TOKEN on the server.'
    );
  }

  const params = new URLSearchParams({
    refresh_token: refreshToken,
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

export function getZohoOAuthStatusSummary() {
  const cfg = getZohoConfig();
  const status = getZohoConfigStatus();
  const hasActiveAccessToken = Boolean(
    cachedAccessToken && Date.now() < cachedExpiresAt - 10_000
  );

  return {
    accountsBaseUrl: cfg.accountsBaseUrl,
    apiBaseUrl: cfg.apiBaseUrl,
    redirectUri: cfg.redirectUri,
    requestedScopes: REQUIRED_ZOHO_SCOPES,
    hasClientId: Boolean(cfg.clientId),
    hasClientSecret: Boolean(cfg.clientSecret),
    hasRefreshToken: Boolean(getEffectiveRefreshToken()),
    refreshTokenSource: cfg.refreshToken
      ? 'env'
      : runtimeRefreshToken
        ? 'runtime-memory'
        : 'none',
    hasActiveAccessToken,
    accessTokenExpiresAt: hasActiveAccessToken
      ? new Date(cachedExpiresAt).toISOString()
      : null,
    oauthClientReady: status.oauthClientReady,
    oauthAuthorized: status.oauthReady || hasActiveAccessToken,
    creatorConfigured: status.creatorReady,
    requestedMode: status.requestedMode,
    activeMode: status.activeMode,
    fallbackToLocalDemo: status.activeMode === 'local-demo',
    missingVars: status.missingCreatorVars,
    authEndpoint: '/api/zoho/auth',
  };
}
