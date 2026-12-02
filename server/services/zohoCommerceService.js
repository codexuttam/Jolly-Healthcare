import { getZohoAccessToken, getZohoConfigStatus } from './zohoAuth.js';
import { toPublicFormulation, APPROVED_PUBLIC_FIELDS } from '../utils/privacySanitizer.js';

/**
 * Zoho Commerce Integration Service (Store API v1)
 *
 * Implements Flow A: Zoho Creator -> Zoho Commerce Public Catalog Sync.
 *
 * PRIVACY GUARANTEE:
 * Every plant record is filtered through toPublicFormulation() BEFORE
 * constructing the outbound Zoho Commerce payload. Only the 5 approved
 * public fields (nodeId, molecule, dosageForm, certification, moq) are
 * ever transmitted. Confidential fields are physically stripped.
 *
 * Official Zoho Commerce REST endpoint:
 *   POST {ZOHO_COMMERCE_API_DOMAIN}/store/api/v1/products
 * Required Headers:
 *   Authorization: Zoho-oauthtoken {access_token}
 *   X-com-zoho-store-organizationid: {ZOHO_COMMERCE_ORG_ID}
 */

export function buildSanitizedCommercePayload(plant) {
  const pub = toPublicFormulation(plant);

  return {
    name: `${pub.molecule} ${pub.dosageForm} (${pub.nodeId})`,
    sku: pub.nodeId,
    product_type: 'goods',
    status: 'active',
    show_in_storefront: true,
    description: `Masked Formulation Node ${pub.nodeId} — ${pub.molecule} (${pub.dosageForm}). Declared Certification: ${pub.certification}. Minimum Order Quantity: ${pub.moq.toLocaleString('en-US')} units.`,
    custom_fields: [
      { api_name: 'cf_masked_node_id', value: pub.nodeId },
      { api_name: 'cf_molecule', value: pub.molecule },
      { api_name: 'cf_dosage_form', value: pub.dosageForm },
      { api_name: 'cf_certification', value: pub.certification },
      { api_name: 'cf_moq_units', value: pub.moq },
    ],
    _approvedFieldsSent: APPROVED_PUBLIC_FIELDS,
  };
}

export async function syncPublishedFormulationsToCommerce(plants) {
  const publishedPlants = plants.filter((p) => p.publicationStatus === 'Published');
  const sanitizedPayloads = publishedPlants.map(buildSanitizedCommercePayload);
  const config = getZohoConfigStatus();
  const timestamp = new Date().toISOString();

  if (config.activeMode !== 'zoho-live' || !config.commerceReady) {
    return {
      syncedToZoho: false,
      mode: 'local-demo',
      timestamp,
      publishedCount: publishedPlants.length,
      excludedConfidentialFields: [
        'realPlantName',
        'factoryAddress',
        'licenseNumber',
        'id',
        'confidentialNotes',
      ],
      approvedFieldsIncluded: APPROVED_PUBLIC_FIELDS,
      previewPayloads: sanitizedPayloads,
      message:
        'Local demo dry-run completed. Zoho Commerce credentials are not configured; no live Zoho API request was sent.',
    };
  }

  const token = await getZohoAccessToken();
  const domain = process.env.ZOHO_COMMERCE_API_DOMAIN.replace(/\/+$/, '');
  const orgId = process.env.ZOHO_COMMERCE_ORG_ID;
  const results = [];

  for (const payload of sanitizedPayloads) {
    const { _approvedFieldsSent, ...commerceBody } = payload;
    const response = await fetch(`${domain}/store/api/v1/products`, {
      method: 'POST',
      headers: {
        Authorization: `Zoho-oauthtoken ${token}`,
        'X-com-zoho-store-organizationid': orgId,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(commerceBody),
    });

    const data = await response.json().catch(() => ({}));
    results.push({
      sku: payload.sku,
      ok: response.ok,
      status: response.status,
      message: data.message || (response.ok ? 'Synced' : 'Failed'),
    });
  }

  return {
    syncedToZoho: true,
    mode: 'zoho-live',
    timestamp,
    publishedCount: publishedPlants.length,
    results,
    message: 'Published formulations synchronized to Zoho Commerce.',
  };
}
