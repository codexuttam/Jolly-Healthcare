/**
 * Centralized Zoho Creator OAuth 2.0 & India Data Center Configuration.
 *
 * All values come strictly from server-side environment variables.
 * Never import this module into frontend code or serialize secrets to clients.
 */

export function getZohoConfig() {
  return {
    integrationMode:
      process.env.ZOHO_INTEGRATION_MODE === 'zoho-live'
        ? 'zoho-live'
        : process.env.ZOHO_INTEGRATION_MODE === 'local-demo'
          ? 'local-demo'
          : 'auto',
    accountsBaseUrl: (
      process.env.ZOHO_ACCOUNTS_BASE_URL ||
      process.env.ZOHO_ACCOUNTS_DOMAIN ||
      'https://accounts.zoho.in'
    ).replace(/\/+$/, ''),
    apiBaseUrl: (
      process.env.ZOHO_API_BASE_URL || 'https://www.zohoapis.in'
    ).replace(/\/+$/, ''),
    clientId: (process.env.ZOHO_CLIENT_ID || '').trim(),
    clientSecret: (process.env.ZOHO_CLIENT_SECRET || '').trim(),
    refreshToken: (process.env.ZOHO_REFRESH_TOKEN || '').trim(),
    ownerName: (
      process.env.ZOHO_CREATOR_OWNER_NAME ||
      process.env.ZOHO_CREATOR_ACCOUNT_OWNER ||
      ''
    ).trim(),
    appLinkName: (process.env.ZOHO_CREATOR_APP_LINK_NAME || '').trim(),
    plantFormLinkName: (
      process.env.ZOHO_PLANT_FORM_LINK_NAME || 'Plant_Registration'
    ).trim(),
    plantReportLinkName: (
      process.env.ZOHO_PLANT_REPORT_LINK_NAME ||
      process.env.ZOHO_CREATOR_PLANT_REPORT ||
      'All_Plant_Registrations'
    ).trim(),
    rfqFormLinkName: (
      process.env.ZOHO_RFQ_FORM_LINK_NAME ||
      process.env.ZOHO_CREATOR_RFQ_FORM ||
      'RFQ_Inquiries'
    ).trim(),
    rfqReportLinkName: (
      process.env.ZOHO_RFQ_REPORT_LINK_NAME ||
      process.env.ZOHO_CREATOR_RFQ_REPORT ||
      'All_RFQ_Inquiries'
    ).trim(),
    commerceApiDomain: (
      process.env.ZOHO_COMMERCE_API_DOMAIN || 'https://commerce.zoho.in'
    ).replace(/\/+$/, ''),
    commerceOrgId: (process.env.ZOHO_COMMERCE_ORG_ID || '').trim(),
  };
}

export function getZohoConfigStatus() {
  const cfg = getZohoConfig();

  const envChecks = {
    ZOHO_CLIENT_ID: Boolean(cfg.clientId),
    ZOHO_CLIENT_SECRET: Boolean(cfg.clientSecret),
    ZOHO_REFRESH_TOKEN: Boolean(cfg.refreshToken),
    ZOHO_ACCOUNTS_BASE_URL: Boolean(cfg.accountsBaseUrl),
    ZOHO_API_BASE_URL: Boolean(cfg.apiBaseUrl),
    ZOHO_CREATOR_OWNER_NAME: Boolean(cfg.ownerName),
    ZOHO_CREATOR_APP_LINK_NAME: Boolean(cfg.appLinkName),
    ZOHO_PLANT_FORM_LINK_NAME: Boolean(cfg.plantFormLinkName),
    ZOHO_PLANT_REPORT_LINK_NAME: Boolean(cfg.plantReportLinkName),
    ZOHO_RFQ_FORM_LINK_NAME: Boolean(cfg.rfqFormLinkName),
  };

  const oauthReady =
    envChecks.ZOHO_CLIENT_ID &&
    envChecks.ZOHO_CLIENT_SECRET &&
    envChecks.ZOHO_REFRESH_TOKEN &&
    envChecks.ZOHO_ACCOUNTS_BASE_URL;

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
  if (cfg.integrationMode === 'zoho-live') {
    activeMode = creatorReady ? 'zoho-live' : 'zoho-misconfigured';
  } else if (cfg.integrationMode === 'auto' && creatorReady) {
    activeMode = 'zoho-live';
  }

  return {
    requestedMode: cfg.integrationMode,
    activeMode,
    oauthReady,
    creatorReady,
    commerceReady,
    missingCreatorVars,
    envChecks,
  };
}
