import { getZohoConfig } from '../config/zohoConfig.js';
import {
  getZohoAccessToken,
  getZohoConfigStatus,
  invalidateZohoAccessToken,
} from './zohoAuth.js';
import { toPublicFormulation } from '../utils/privacySanitizer.js';

/**
 * Zoho Creator API v2.1 Service (India Data Centre: https://www.zohoapis.in)
 *
 * Official v2.1 Endpoints:
 *  - Read Plant Records (with record_cursor pagination):
 *      GET  {ZOHO_API_BASE_URL}/creator/v2.1/data/{owner}/{app}/report/{plantReport}?max_records=200
 *  - Create RFQ Record (triggers RFQ_Inquiry_On_Create workflow by default):
 *      POST {ZOHO_API_BASE_URL}/creator/v2.1/data/{owner}/{app}/form/{rfqForm}
 *
 * Minimum OAuth 2.0 Scopes:
 *  - ZohoCreator.report.READ
 *  - ZohoCreator.form.CREATE
 *
 * Lookup Field Contract:
 *  In RFQ_Inquiries, `Masked_Node_ID` is a Lookup field referencing `Plant_Registration`.
 *  Zoho Creator API v2.1 requires the parent record's unique Creator `ID` string
 *  (resolved internally by our backend, never accepted from or exposed to the frontend).
 */

const CACHE_TTL_MS = 15_000;
const MAX_PAGINATION_PAGES = 25;

let cachedCreatorPlants = null;
let cachedCreatorPlantsAt = 0;

function getCreatorDataBaseUrl() {
  const cfg = getZohoConfig();
  return `${cfg.apiBaseUrl}/creator/v2.1/data/${encodeURIComponent(cfg.ownerName)}/${encodeURIComponent(cfg.appLinkName)}`;
}

export function isRecordPublished(record) {
  const flag = record?.Published_to_Commerce;
  if (typeof flag === 'boolean') return flag;
  if (typeof flag === 'number') return flag === 1;
  if (typeof flag === 'string') return flag.trim().toLowerCase() === 'true';
  return false;
}

/**
 * Filters raw Zoho Creator Plant_Registration_Report records for
 * Published_to_Commerce == true and maps each to the strict 5-field public DTO.
 */
export function filterAndMapPublishedCreatorPlants(records) {
  if (!Array.isArray(records)) return [];
  return records
    .filter((rec) => isRecordPublished(rec) && String(rec?.Masked_Node_ID || '').trim())
    .map(mapCreatorPlantToPublicDTO);
}

/**
 * Strict DTO mapper from a raw Zoho Creator Plant_Registration record to
 * approved public fields ONLY.
 * Explicitly excludes: ID, Real_Plant_Name, Factory_Address, License_Number.
 */
export function mapCreatorPlantToPublicDTO(record) {
  return toPublicFormulation({
    nodeId: String(record?.Masked_Node_ID || '').trim(),
    molecule: String(record?.Molecule || '').trim(),
    dosageForm: String(record?.Dosage_Form || '').trim(),
    certification: String(record?.Certification || '').trim(),
    moq: Number(record?.MOQ || 0),
    isDemoData: false,
  });
}

async function zohoAuthorizedFetch(url, options = {}, retried = false) {
  const cfg = getZohoConfig();
  const token = await getZohoAccessToken({ forceRefresh: retried });
  const headers = {
    Accept: 'application/json',
    Authorization: `Zoho-oauthtoken ${token}`,
    ...(cfg.creatorEnvironment ? { environment: cfg.creatorEnvironment } : {}),
    ...(options.headers || {}),
  };

  const response = await fetch(url, {
    ...options,
    headers,
  });

  if (response.status === 401 && !retried) {
    invalidateZohoAccessToken();
    return zohoAuthorizedFetch(url, options, true);
  }

  return response;
}

export function clearCreatorPlantCache() {
  cachedCreatorPlants = null;
  cachedCreatorPlantsAt = 0;
}

/**
 * Fetches all Plant_Registration records from Zoho Creator across pages using
 * v2.1 `max_records=200` and the `record_cursor` response/request header.
 * Returns raw records strictly for internal server processing (never sent directly to clients).
 */
export async function fetchAllPlantRecordsFromCreator({ forceRefresh = false } = {}) {
  const status = getZohoConfigStatus();
  if (!status.creatorReady) {
    throw new Error(
      `Zoho Creator configuration incomplete. Missing: ${status.missingCreatorVars.join(', ')}`
    );
  }

  const now = Date.now();
  if (!forceRefresh && cachedCreatorPlants && now - cachedCreatorPlantsAt < CACHE_TTL_MS) {
    return cachedCreatorPlants;
  }

  const cfg = getZohoConfig();
  const baseUrl = getCreatorDataBaseUrl();
  // Request ONLY the 5 public fields + Published_to_Commerce (Zoho Creator always includes ID for internal lookup resolution)
  // Using field_config=custom ensures MOQ & Published_to_Commerce are returned even if hidden from the report's quick_view,
  // AND prevents confidential fields (Real_Plant_Name, Factory_Address, License_Number) from even traversing the wire.
  const fieldsParam = encodeURIComponent(
    'Masked_Node_ID,Molecule,Dosage_Form,Certification,MOQ,Published_to_Commerce'
  );
  const reportUrl = `${baseUrl}/report/${encodeURIComponent(cfg.plantReportLinkName)}?max_records=200&field_config=custom&fields=${fieldsParam}`;

  const allRecords = [];
  let cursor = null;
  let pageCount = 0;

  while (pageCount < MAX_PAGINATION_PAGES) {
    pageCount += 1;
    const reqHeaders = cursor ? { record_cursor: cursor } : {};
    const response = await zohoAuthorizedFetch(reportUrl, {
      method: 'GET',
      headers: reqHeaders,
    });

    const payload = await response.json().catch(() => ({}));

    // Zoho Creator returns code 3100 when a report has zero records
    if (payload.code === 3100) {
      break;
    }

    if (!response.ok || (payload.code && payload.code !== 3000)) {
      throw new Error(
        `Zoho Creator plant fetch failed (${response.status}): ${payload.message || 'Unexpected API error'}`
      );
    }

    if (Array.isArray(payload.data)) {
      allRecords.push(...payload.data);
    }

    const nextCursor = response.headers.get('record_cursor');
    if (!nextCursor) break;
    cursor = nextCursor;
  }

  cachedCreatorPlants = allRecords;
  cachedCreatorPlantsAt = Date.now();
  return allRecords;
}

/**
 * Returns ONLY published formulations mapped to the 5 approved public fields.
 */
export async function getPublishedPlantsFromCreator({ forceRefresh = false } = {}) {
  const records = await fetchAllPlantRecordsFromCreator({ forceRefresh });
  return filterAndMapPublishedCreatorPlants(records);
}

/**
 * Returns a single published formulation by Masked Node ID, or null if missing/unpublished.
 */
export async function getPublishedPlantByNodeIdFromCreator(nodeId) {
  const target = String(nodeId || '').trim().toUpperCase();
  if (!target) return null;

  const records = await fetchAllPlantRecordsFromCreator();
  const match = records.find(
    (rec) =>
      isRecordPublished(rec) &&
      String(rec?.Masked_Node_ID || '').trim().toUpperCase() === target
  );

  return match ? mapCreatorPlantToPublicDTO(match) : null;
}

/**
 * Internal-only lookup resolver: maps a public Masked_Node_ID to the actual
 * Zoho Creator Plant_Registration record ID and verifies Published_to_Commerce == true.
 * Never return the Creator record ID in any public API response.
 */
export async function resolvePublishedPlantCreatorRecord(nodeId) {
  const target = String(nodeId || '').trim().toUpperCase();
  if (!target) return null;

  // Always check fresh Creator data before accepting an RFQ so newly unpublished nodes are rejected
  const records = await fetchAllPlantRecordsFromCreator({ forceRefresh: true });
  const match = records.find(
    (rec) =>
      isRecordPublished(rec) &&
      String(rec?.Masked_Node_ID || '').trim().toUpperCase() === target
  );

  if (!match || !match.ID) return null;

  return {
    creatorRecordId: String(match.ID),
    nodeId: String(match.Masked_Node_ID).trim(),
  };
}

/**
 * Creates a record in Zoho Creator's `RFQ_Inquiries` form via API v2.1.
 *
 * - Sets `Masked_Node_ID` to the parent Plant_Registration Creator Record ID (Lookup field).
 * - Sets `Status` to `"New"`.
 * - Intentionally omits `skip_workflow` so Zoho Creator's `RFQ_Inquiry_On_Create`
 *   workflow executes automatically (sending admin notification + buyer acknowledgement).
 */
export async function createRFQInZohoCreator({
  buyerName,
  buyerEmail,
  targetQuantity,
  creatorRecordId,
}) {
  const status = getZohoConfigStatus();
  if (!status.creatorReady) {
    throw new Error(
      `Zoho Creator configuration incomplete. Missing: ${status.missingCreatorVars.join(', ')}`
    );
  }

  const cfg = getZohoConfig();
  const url = `${getCreatorDataBaseUrl()}/form/${encodeURIComponent(cfg.rfqFormLinkName)}`;

  const payload = {
    data: {
      Buyer_Name: buyerName,
      Buyer_Email: buyerEmail,
      Target_Quantity: targetQuantity,
      Masked_Node_ID: String(creatorRecordId),
      Status: 'New',
    },
  };

  const response = await zohoAuthorizedFetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  const result = await response.json().catch(() => ({}));
  const creatorCode = result?.code ?? result?.result?.[0]?.code;

  if (!response.ok || (creatorCode !== undefined && creatorCode !== 3000)) {
    const detail =
      result?.message ||
      result?.result?.[0]?.message ||
      (result?.error ? JSON.stringify(result.error) : 'Failed to create RFQ in Zoho Creator');
    throw new Error(`Zoho Creator RFQ submission failed (${response.status}): ${detail}`);
  }

  return {
    syncedToZoho: true,
    mode: 'zoho-live',
    created: true,
  };
}

/**
 * Legacy helper retained for backward compatibility with internal admin flows.
 */
export async function pushRFQToZohoCreator(rfqRecord, creatorRecordId = null) {
  const status = getZohoConfigStatus();
  if (status.activeMode !== 'zoho-live' || !status.creatorReady) {
    return {
      syncedToZoho: false,
      mode: 'local-demo',
      note: 'Stored in local prototype datastore. Zoho Creator live credentials are not configured.',
    };
  }

  let resolvedId = creatorRecordId;
  if (!resolvedId) {
    const resolved = await resolvePublishedPlantCreatorRecord(rfqRecord.nodeId);
    if (!resolved) {
      throw new Error(
        `Masked Node ID "${rfqRecord.nodeId}" was not found or is unpublished in Zoho Creator.`
      );
    }
    resolvedId = resolved.creatorRecordId;
  }

  return createRFQInZohoCreator({
    buyerName: rfqRecord.buyerName,
    buyerEmail: rfqRecord.buyerEmail,
    targetQuantity: rfqRecord.targetQuantity,
    creatorRecordId: resolvedId,
  });
}
