import { apiRequest } from './apiClient';

/**
 * RFQ Submission & Admin RFQ Management Service
 *
 * Public buyers submit to POST /api/rfqs. The backend resolves the Masked Node ID
 * to the internal Zoho Creator Plant_Registration record ID and creates the
 * lookup-linked record in RFQ_Inquiries with Status = "New".
 */

export async function submitPublicRFQ({ buyerName, buyerEmail, targetQuantity, nodeId }) {
  return apiRequest('/api/rfqs', {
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
