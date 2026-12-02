import { getZohoAccessToken, getZohoConfigStatus } from './zohoAuth.js';

/**
 * Zoho Creator Integration Service (API v2.1)
 *
 * Manages:
 *  - Internal Plant Vault records (Plant_Registration form / All_Plants report)
 *  - Incoming RFQ records (RFQ_Inquiries form / All_RFQ_Inquiries report)
 *
 * Official Zoho Creator v2.1 REST endpoints:
 *  - Add Record:
 *      POST {ZOHO_CREATOR_API_DOMAIN}/creator/v2.1/data/{account_owner}/{app_link_name}/form/{form_link_name}
 *  - Get Records:
 *      GET  {ZOHO_CREATOR_API_DOMAIN}/creator/v2.1/data/{account_owner}/{app_link_name}/report/{report_link_name}
 *
 * Required OAuth Scopes:
 *  - ZohoCreator.form.CREATE
 *  - ZohoCreator.report.READ
 *  - ZohoCreator.report.UPDATE
 */

function getCreatorBaseUrl() {
  const domain = (process.env.ZOHO_CREATOR_API_DOMAIN || '').replace(/\/+$/, '');
  const owner = encodeURIComponent(process.env.ZOHO_CREATOR_ACCOUNT_OWNER || '');
  const app = encodeURIComponent(process.env.ZOHO_CREATOR_APP_LINK_NAME || 'jollyrx-plant-vault');
  return `${domain}/creator/v2.1/data/${owner}/${app}`;
}

export async function pushRFQToZohoCreator(rfqRecord) {
  const config = getZohoConfigStatus();
  if (config.activeMode !== 'zoho-live' || !config.creatorReady) {
    return {
      syncedToZoho: false,
      mode: 'local-demo',
      note: 'Stored in local prototype datastore. Zoho Creator live credentials are not configured.',
    };
  }

  const token = await getZohoAccessToken();
  const rfqForm = encodeURIComponent(process.env.ZOHO_CREATOR_RFQ_FORM || 'RFQ_Inquiries');
  const url = `${getCreatorBaseUrl()}/form/${rfqForm}`;

  const zohoPayload = {
    data: {
      RFQ_ID: rfqRecord.rfqId,
      Buyer_Name: rfqRecord.buyerName,
      Buyer_Email: rfqRecord.buyerEmail,
      Target_Quantity: rfqRecord.targetQuantity,
      Masked_Node_ID: rfqRecord.nodeId,
      Status: rfqRecord.status,
    },
  };

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Zoho-oauthtoken ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(zohoPayload),
  });

  const result = await response.json().catch(() => ({}));
  if (!response.ok || (result.code && result.code !== 3000)) {
    throw new Error(
      `Zoho Creator RFQ submission failed (${response.status}): ${result.message || 'Unknown error'}`
    );
  }

  return {
    syncedToZoho: true,
    mode: 'zoho-live',
    zohoRecordId: result?.data?.ID || null,
  };
}

export async function fetchPlantsFromZohoCreator() {
  const config = getZohoConfigStatus();
  if (config.activeMode !== 'zoho-live' || !config.creatorReady) {
    return {
      syncedFromZoho: false,
      mode: 'local-demo',
      records: null,
    };
  }

  const token = await getZohoAccessToken();
  const report = encodeURIComponent(process.env.ZOHO_CREATOR_PLANT_REPORT || 'All_Plants');
  const url = `${getCreatorBaseUrl()}/report/${report}`;

  const response = await fetch(url, {
    method: 'GET',
    headers: {
      Authorization: `Zoho-oauthtoken ${token}`,
    },
  });

  const result = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(
      `Zoho Creator Plant Vault read failed (${response.status}): ${result.message || 'Unknown error'}`
    );
  }

  return {
    syncedFromZoho: true,
    mode: 'zoho-live',
    records: result.data || [],
  };
}
