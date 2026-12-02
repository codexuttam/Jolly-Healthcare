import { apiRequest } from './apiClient';

/**
 * Internal Zoho Creator / Plant Vault & Integration Service
 *
 * Strictly gated behind internal admin authentication.
 */

export async function adminLogin(passcode) {
  return apiRequest('/api/admin/login', {
    method: 'POST',
    body: { passcode },
  });
}

export async function adminLogout() {
  return apiRequest('/api/admin/logout', {
    method: 'POST',
    requireAdmin: true,
  });
}

export async function verifyAdminSession() {
  return apiRequest('/api/admin/session', { requireAdmin: true });
}

export async function fetchAdminOverview() {
  return apiRequest('/api/admin/overview', { requireAdmin: true });
}

export async function fetchPlantVault() {
  return apiRequest('/api/admin/plants', { requireAdmin: true });
}

export async function createPlantRecord(payload) {
  return apiRequest('/api/admin/plants', {
    method: 'POST',
    body: payload,
    requireAdmin: true,
  });
}

export async function updatePlantRecord(plantId, payload) {
  return apiRequest(`/api/admin/plants/${encodeURIComponent(plantId)}`, {
    method: 'PUT',
    body: payload,
    requireAdmin: true,
  });
}

export async function fetchIntegrationStatus() {
  return apiRequest('/api/admin/integrations/status', { requireAdmin: true });
}

export async function triggerCatalogSync() {
  return apiRequest('/api/admin/integrations/sync-catalog', {
    method: 'POST',
    requireAdmin: true,
  });
}
