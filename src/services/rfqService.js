import { apiRequest } from './apiClient';

/**
 * RFQ Submission & Admin RFQ Management Service
 *
 * Flow B: Public Storefront -> Server API -> Zoho Creator (or local demo store)
 */

export async function submitPublicRFQ({ buyerName, buyerEmail, targetQuantity, nodeId }) {
  return apiRequest('/api/public/rfqs', {
    method: 'POST',
    body: {
      buyerName,
      buyerEmail,
      targetQuantity: Number(targetQuantity),
      nodeId,
    },
  });
}

export async function fetchAdminRFQs() {
  return apiRequest('/api/admin/rfqs', { requireAdmin: true });
}

export async function updateAdminRFQStatus(rfqId, status) {
  return apiRequest(`/api/admin/rfqs/${encodeURIComponent(rfqId)}/status`, {
    method: 'PATCH',
    body: { status },
    requireAdmin: true,
  });
}
