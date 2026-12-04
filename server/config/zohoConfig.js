import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

/**
 * Centralized Zoho OAuth 2.0 & Creator Configuration (India Data Centre).
 *
 * All credentials and Zoho Creator link names are read strictly from the
 * canonical root .env file. No owner names, app link names, or report link
 * names are invented here.
 */

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Single canonical path to the project root .env file used by both dotenv and OAuth callback persistence
export const ROOT_ENV_PATH = path.resolve(__dirname, '..', '..', '.env');

let lastLoadedEnvMtimeMs = -1;

/**
 * Ensures the root .env file is loaded before reading process.env, and
 * automatically reloads if .env is modified while the server is running
 * (since `node --watch` only watches JS modules, not .env).
 */
export function ensureRootEnvLoaded() {
  try {
    if (!fs.existsSync(ROOT_ENV_PATH)) return;
    const { mtimeMs } = fs.statSync(ROOT_ENV_PATH);
    if (mtimeMs !== lastLoadedEnvMtimeMs) {
      dotenv.config({ path: ROOT_ENV_PATH, override: true });
      lastLoadedEnvMtimeMs = mtimeMs;
    }
  } catch {
    // Ignore filesystem errors; fall back to existing process.env
  }
}

// Load immediately when this config module is first imported (before any ESM consumer reads process.env)
ensureRootEnvLoaded();

export const REQUIRED_ZOHO_SCOPES = Object.freeze([
  'ZohoCreator.report.READ',
  'ZohoCreator.form.CREATE',
  'ZohoCreator.meta.application.READ',
]);

export function getZohoConfig() {
  ensureRootEnvLoaded();
  const isProduction =
    (process.env.NODE_ENV || '').trim().toLowerCase() === 'production' ||
    process.env.VERCEL === '1';
  const rawMode = (process.env.ZOHO_INTEGRATION_MODE || '').trim().toLowerCase();
  const integrationMode = isProduction
    ? 'zoho-live'
    : rawMode === 'zoho-live'
      ? 'zoho-live'
      : rawMode === 'local-demo'
        ? 'local-demo'
        : 'auto';

  const defaultRedirectUri = isProduction
    ? ''
    : 'http://localhost:3001/api/zoho/callback';

  return {
    isProduction,
    integrationMode,
    accountsBaseUrl: (
      process.env.ZOHO_ACCOUNTS_BASE_URL || 'https://accounts.zoho.in'
    ).replace(/\/+$/, ''),
    apiBaseUrl: (
      process.env.ZOHO_API_BASE_URL || 'https://www.zohoapis.in'
    ).replace(/\/+$/, ''),
    redirectUri: (
      process.env.ZOHO_REDIRECT_URI || defaultRedirectUri
    ).trim(),
    clientId: (process.env.ZOHO_CLIENT_ID || '').trim(),
    clientSecret: (process.env.ZOHO_CLIENT_SECRET || '').trim(),
    refreshToken: (process.env.ZOHO_REFRESH_TOKEN || '').trim(),
    ownerName: (process.env.ZOHO_CREATOR_OWNER_NAME || '').trim(),
    appLinkName: (process.env.ZOHO_CREATOR_APP_LINK_NAME || '').trim(),
    creatorEnvironment: (process.env.ZOHO_CREATOR_ENVIRONMENT || 'production').trim(),
    plantFormLinkName: (process.env.ZOHO_PLANT_FORM_LINK_NAME || '').trim(),
    plantReportLinkName: (process.env.ZOHO_PLANT_REPORT_LINK_NAME || '').trim(),
    rfqFormLinkName: (process.env.ZOHO_RFQ_FORM_LINK_NAME || '').trim(),
    rfqReportLinkName: (process.env.ZOHO_RFQ_REPORT_LINK_NAME || '').trim(),
    commerceApiDomain: (
      process.env.ZOHO_COMMERCE_API_DOMAIN || 'https://commerce.zoho.in'
    ).replace(/\/+$/, ''),
    commerceOrgId: (process.env.ZOHO_COMMERCE_ORG_ID || '').trim(),
  };
}

export function getZohoConfigStatus({ hasRuntimeRefreshToken = false } = {}) {
  const cfg = getZohoConfig();
  const hasRefreshToken = Boolean(cfg.refreshToken) || hasRuntimeRefreshToken;

  const envChecks = {
    ZOHO_CLIENT_ID: Boolean(cfg.clientId),
    ZOHO_CLIENT_SECRET: Boolean(cfg.clientSecret),
    ZOHO_REDIRECT_URI: Boolean(cfg.redirectUri),
    ZOHO_REFRESH_TOKEN: hasRefreshToken,
    ZOHO_ACCOUNTS_BASE_URL: Boolean(cfg.accountsBaseUrl),
    ZOHO_API_BASE_URL: Boolean(cfg.apiBaseUrl),
    ZOHO_CREATOR_OWNER_NAME: Boolean(cfg.ownerName),
    ZOHO_CREATOR_APP_LINK_NAME: Boolean(cfg.appLinkName),
    ZOHO_PLANT_FORM_LINK_NAME: Boolean(cfg.plantFormLinkName),
    ZOHO_PLANT_REPORT_LINK_NAME: Boolean(cfg.plantReportLinkName),
    ZOHO_RFQ_FORM_LINK_NAME: Boolean(cfg.rfqFormLinkName),
  };

  const oauthClientReady =
    envChecks.ZOHO_CLIENT_ID &&
    envChecks.ZOHO_CLIENT_SECRET &&
    envChecks.ZOHO_REDIRECT_URI &&
    envChecks.ZOHO_ACCOUNTS_BASE_URL;

  const oauthReady = oauthClientReady && hasRefreshToken;

  const creatorReady =
    oauthReady &&
    envChecks.ZOHO_API_BASE_URL &&
    envChecks.ZOHO_CREATOR_OWNER_NAME &&
    envChecks.ZOHO_CREATOR_APP_LINK_NAME &&
    envChecks.ZOHO_PLANT_REPORT_LINK_NAME &&
    envChecks.ZOHO_RFQ_FORM_LINK_NAME;

  const commerceReady = oauthReady && Boolean(cfg.commerceOrgId);

  const missingCreatorVars = Object.entries(envChecks)
    .filter(([, present]) => !present)
    .map(([key]) => key);

  let activeMode = 'local-demo';
  if (cfg.isProduction || cfg.integrationMode === 'zoho-live') {
    activeMode = creatorReady ? 'zoho-live' : 'zoho-misconfigured';
  } else if (cfg.integrationMode === 'auto' && creatorReady) {
    activeMode = 'zoho-live';
  }

  return {
    isProduction: cfg.isProduction,
    requestedMode: cfg.integrationMode,
    activeMode,
    oauthClientReady,
    oauthReady,
    creatorReady,
    commerceReady,
    missingCreatorVars,
    envChecks,
  };
}
