/**
 * Privacy projection layer for JollyRx Masked Manufacturer Architecture.
 *
 * CRITICAL PRIVACY RULE:
 * Public endpoints and Zoho Commerce sync payloads MUST pass through
 * toPublicFormulation() so confidential plant attributes (realPlantName,
 * factoryAddress, licenseNumber, internal id, confidentialNotes) can NEVER
 * leak to the public catalog, API responses, or browser storage.
 */

export const APPROVED_PUBLIC_FIELDS = Object.freeze([
  'nodeId',
  'molecule',
  'dosageForm',
  'certification',
  'moq',
]);

export function toPublicFormulation(plant) {
  return {
    nodeId: plant.nodeId,
    molecule: plant.molecule,
    dosageForm: plant.dosageForm,
    certification: plant.certification,
    moq: Number(plant.moq),
    isDemoData: Boolean(plant.isDemoData),
  };
}

export function validateRFQPayload(body) {
  const errors = {};

  const buyerName = typeof body?.buyerName === 'string' ? body.buyerName.trim() : '';
  const buyerEmail = typeof body?.buyerEmail === 'string' ? body.buyerEmail.trim() : '';
  const nodeId = typeof body?.nodeId === 'string' ? body.nodeId.trim() : '';
  const rawQty = body?.targetQuantity;
  const parsedQty = Number(rawQty);

  if (!buyerName) {
    errors.buyerName = 'Buyer name is required.';
  } else if (buyerName.length < 2 || buyerName.length > 120) {
    errors.buyerName = 'Buyer name must be between 2 and 120 characters.';
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  if (!buyerEmail) {
    errors.buyerEmail = 'Email address is required.';
  } else if (!emailRegex.test(buyerEmail)) {
    errors.buyerEmail = 'Enter a valid business email address.';
  }

  if (rawQty === undefined || rawQty === null || rawQty === '') {
    errors.targetQuantity = 'Target quantity is required.';
  } else if (!Number.isInteger(parsedQty) || parsedQty <= 0) {
    errors.targetQuantity = 'Target quantity must be a positive whole number greater than zero.';
  }

  if (!nodeId) {
    errors.nodeId = 'Masked Node ID is required.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    sanitized: {
      buyerName,
      buyerEmail,
      targetQuantity: parsedQty,
      nodeId,
    },
  };
}
