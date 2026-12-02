import { apiRequest } from './apiClient';

/**
 * Public Storefront / Zoho Commerce Catalog Service
 *
 * Fetches ONLY sanitized public formulation fields:
 *   nodeId, molecule, dosageForm, certification, moq
 */

export async function fetchPublicFormulations() {
  return apiRequest('/api/public/formulations');
}

export async function fetchPublicFormulationByNodeId(nodeId) {
  return apiRequest(`/api/public/formulations/${encodeURIComponent(nodeId)}`);
}
