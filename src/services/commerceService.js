import { apiRequest } from './apiClient';

/**
 * Public Manufacturing Catalogue Service
 *
 * Calls GET /api/plants and GET /api/plants/:nodeId on the Express backend,
 * which reads published records from Zoho Creator (or local demo fallback)
 * and strips all confidential fields.
 */

export async function fetchPublicFormulations() {
  return apiRequest('/api/plants');
}

export async function fetchPublicFormulationByNodeId(nodeId) {
  return apiRequest(`/api/plants/${encodeURIComponent(nodeId)}`);
}
