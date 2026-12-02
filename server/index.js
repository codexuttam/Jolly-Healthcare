import 'dotenv/config';
import crypto from 'node:crypto';
import express from 'express';
import { initialDemoPlants } from './data/demoPlants.js';
import { initialDemoRFQs } from './data/demoRFQs.js';
import {
  APPROVED_PUBLIC_FIELDS,
  toPublicFormulation,
  validateRFQPayload,
} from './utils/privacySanitizer.js';
import { getZohoConfigStatus } from './services/zohoAuth.js';
import { pushRFQToZohoCreator } from './services/zohoCreatorService.js';
import { syncPublishedFormulationsToCommerce } from './services/zohoCommerceService.js';

const app = express();
const PORT = Number(process.env.PORT) || 3001;
const ADMIN_PASSCODE = process.env.ADMIN_DEMO_PASSCODE || 'jollyrx-internal-2026';

app.use(express.json({ limit: '256kb' }));

// In-memory prototype store (clearly labelled as demo data when Zoho is not live)
let plants = initialDemoPlants.map((p) => ({ ...p }));
let rfqs = initialDemoRFQs.map((r) => ({ ...r }));
let rfqSequence = rfqs.length;
const activeAdminSessions = new Set();
const recentSubmissionKeys = new Map();
const syncHistory = [];

// ---------------------------------------------------------------------------
// Auth helper for Internal Admin Boundary
// ---------------------------------------------------------------------------
function requireAdminAuth(req, res, next) {
  const token = req.header('x-jollyrx-admin-token');
  if (!token || !activeAdminSessions.has(token)) {
    return res.status(401).json({
      error: 'Unauthorized. Authenticate with the internal JollyRx Admin Console to access confidential records.',
    });
  }
  return next();
}

// ---------------------------------------------------------------------------
// PUBLIC ENDPOINTS (Strictly sanitized — zero confidential plant fields)
// ---------------------------------------------------------------------------

app.get('/api/health', (_req, res) => {
  const zoho = getZohoConfigStatus();
  res.json({
    status: 'ok',
    service: 'jollyrx-api',
    integrationMode: zoho.activeMode,
    timestamp: new Date().toISOString(),
  });
});

app.get('/api/public/formulations', (_req, res) => {
  const publicCatalog = plants
    .filter((plant) => plant.publicationStatus === 'Published')
    .map(toPublicFormulation);

  res.json({
    data: publicCatalog,
    approvedFields: APPROVED_PUBLIC_FIELDS,
    isDemoData: true,
  });
});

app.get('/api/public/formulations/:nodeId', (req, res) => {
  const requestedNodeId = String(req.params.nodeId || '').trim().toUpperCase();
  const match = plants.find(
    (plant) =>
      plant.publicationStatus === 'Published' &&
      plant.nodeId.toUpperCase() === requestedNodeId
  );

  if (!match) {
    return res.status(404).json({
      error: `No published formulation found for Node ID "${requestedNodeId}".`,
    });
  }

  return res.json({
    data: toPublicFormulation(match),
    approvedFields: APPROVED_PUBLIC_FIELDS,
    isDemoData: true,
  });
});

app.post('/api/public/rfqs', async (req, res) => {
  const validation = validateRFQPayload(req.body);
  if (!validation.isValid) {
    return res.status(400).json({
      error: 'Please correct the highlighted fields before submitting.',
      fieldErrors: validation.errors,
    });
  }

  const { buyerName, buyerEmail, targetQuantity, nodeId } = validation.sanitized;

  // Verify the target Node ID corresponds to a published formulation
  const targetPlant = plants.find(
    (plant) =>
      plant.publicationStatus === 'Published' &&
      plant.nodeId.toUpperCase() === nodeId.toUpperCase()
  );

  if (!targetPlant) {
    return res.status(404).json({
      error: `Selected Masked Node ID "${nodeId}" is not available for quotation requests.`,
    });
  }

  // Prevent accidental duplicate submissions within 15 seconds
  const dedupeKey = `${buyerEmail.toLowerCase()}|${targetPlant.nodeId}|${targetQuantity}`;
  const lastSubmitted = recentSubmissionKeys.get(dedupeKey);
  if (lastSubmitted && Date.now() - lastSubmitted < 15_000) {
    return res.status(409).json({
      error:
        'A duplicate quotation request with identical details was just submitted. Please wait a moment before submitting again.',
    });
  }

  rfqSequence += 1;
  const rfqId = `RFQ-2026-${String(rfqSequence).padStart(4, '0')}`;
  const newRfq = {
    rfqId,
    buyerName,
    buyerEmail,
    nodeId: targetPlant.nodeId,
    targetQuantity,
    submittedAt: new Date().toISOString(),
    status: 'New',
    source: getZohoConfigStatus().activeMode,
    isDemoData: getZohoConfigStatus().activeMode !== 'zoho-live',
  };

  try {
    const zohoResult = await pushRFQToZohoCreator(newRfq);
    rfqs.unshift(newRfq);
    recentSubmissionKeys.set(dedupeKey, Date.now());

    // Return strictly public confirmation (no confidential plant details)
    return res.status(201).json({
      rfqId: newRfq.rfqId,
      nodeId: newRfq.nodeId,
      submittedAt: newRfq.submittedAt,
      mode: zohoResult.mode,
      syncedToZoho: zohoResult.syncedToZoho,
      message:
        'Your quotation request has been submitted successfully. Our team will review your requirements.',
    });
  } catch (err) {
    return res.status(502).json({
      error:
        err instanceof Error
          ? err.message
          : 'Failed to submit quotation request to backend service.',
    });
  }
});

// ---------------------------------------------------------------------------
// INTERNAL ADMIN AUTHENTICATION
// ---------------------------------------------------------------------------

app.post('/api/admin/login', (req, res) => {
  const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
  if (!passcode || passcode !== ADMIN_PASSCODE) {
    return res.status(401).json({
      error: 'Invalid internal access passcode.',
    });
  }

  const token = crypto.randomBytes(24).toString('hex');
  activeAdminSessions.add(token);
  return res.json({
    token,
    role: 'Internal Sourcing Administrator (Demo)',
    isDemoAuth: true,
  });
});

app.post('/api/admin/logout', (req, res) => {
  const token = req.header('x-jollyrx-admin-token');
  if (token) activeAdminSessions.delete(token);
  res.json({ ok: true });
});

app.get('/api/admin/session', requireAdminAuth, (_req, res) => {
  res.json({
    authenticated: true,
    role: 'Internal Sourcing Administrator (Demo)',
    isDemoAuth: true,
  });
});

// ---------------------------------------------------------------------------
// INTERNAL ADMIN ENDPOINTS (Authenticated boundary)
// ---------------------------------------------------------------------------

function enrichRfqWithPlant(rfq) {
  const plant = plants.find((p) => p.nodeId.toUpperCase() === rfq.nodeId.toUpperCase());
  return {
    ...rfq,
    mappedPlant: plant
      ? {
          id: plant.id,
          realPlantName: plant.realPlantName,
          licenseNumber: plant.licenseNumber,
          molecule: plant.molecule,
          dosageForm: plant.dosageForm,
          certification: plant.certification,
          moq: plant.moq,
        }
      : null,
  };
}

app.get('/api/admin/overview', requireAdminAuth, (_req, res) => {
  const publishedFormulations = plants.filter(
    (p) => p.publicationStatus === 'Published'
  ).length;
  const pendingRfqs = rfqs.filter(
    (r) => r.status === 'New' || r.status === 'Under Review'
  ).length;

  res.json({
    metrics: {
      totalPlants: plants.length,
      publishedFormulations,
      totalRfqs: rfqs.length,
      pendingRfqs,
    },
    recentRfqs: rfqs.slice(0, 5).map(enrichRfqWithPlant),
    integrationMode: getZohoConfigStatus().activeMode,
    isDemoData: true,
  });
});

app.get('/api/admin/plants', requireAdminAuth, (_req, res) => {
  res.json({
    data: plants,
    isDemoData: true,
  });
});

app.post('/api/admin/plants', requireAdminAuth, (req, res) => {
  const {
    realPlantName,
    factoryAddress,
    licenseNumber,
    nodeId,
    molecule,
    dosageForm,
    certification,
    moq,
    publicationStatus,
    confidentialNotes,
  } = req.body || {};

  if (
    !realPlantName?.trim() ||
    !factoryAddress?.trim() ||
    !licenseNumber?.trim() ||
    !nodeId?.trim() ||
    !molecule?.trim() ||
    !dosageForm?.trim() ||
    !certification?.trim()
  ) {
    return res.status(400).json({
      error: 'All plant identity and formulation fields are required.',
    });
  }

  const parsedMoq = Number(moq);
  if (!Number.isInteger(parsedMoq) || parsedMoq <= 0) {
    return res.status(400).json({
      error: 'MOQ must be a positive integer.',
    });
  }

  const normalizedNodeId = nodeId.trim().toUpperCase();
  if (plants.some((p) => p.nodeId.toUpperCase() === normalizedNodeId)) {
    return res.status(409).json({
      error: `Masked Node ID "${normalizedNodeId}" already exists in the Plant Vault.`,
    });
  }

  const newPlant = {
    id: `PLT-INT-${String(plants.length + 1).padStart(3, '0')}`,
    realPlantName: realPlantName.trim(),
    factoryAddress: factoryAddress.trim(),
    licenseNumber: licenseNumber.trim(),
    nodeId: normalizedNodeId,
    molecule: molecule.trim(),
    dosageForm: dosageForm.trim(),
    certification: certification.trim(),
    moq: parsedMoq,
    publicationStatus:
      publicationStatus === 'Draft' || publicationStatus === 'Unpublished'
        ? publicationStatus
        : 'Published',
    confidentialNotes: (confidentialNotes || '').trim(),
    updatedAt: new Date().toISOString(),
    isDemoData: true,
  };

  plants.push(newPlant);
  return res.status(201).json({ data: newPlant });
});

app.put('/api/admin/plants/:id', requireAdminAuth, (req, res) => {
  const idx = plants.findIndex((p) => p.id === req.params.id);
  if (idx === -1) {
    return res.status(404).json({ error: 'Plant record not found.' });
  }

  const current = plants[idx];
  const body = req.body || {};
  const nextNodeId = (body.nodeId ?? current.nodeId).trim().toUpperCase();

  if (
    nextNodeId !== current.nodeId.toUpperCase() &&
    plants.some((p) => p.nodeId.toUpperCase() === nextNodeId)
  ) {
    return res.status(409).json({
      error: `Masked Node ID "${nextNodeId}" is already assigned to another plant.`,
    });
  }

  const parsedMoq = Number(body.moq ?? current.moq);
  if (!Number.isInteger(parsedMoq) || parsedMoq <= 0) {
    return res.status(400).json({ error: 'MOQ must be a positive integer.' });
  }

  const updated = {
    ...current,
    realPlantName: (body.realPlantName ?? current.realPlantName).trim(),
    factoryAddress: (body.factoryAddress ?? current.factoryAddress).trim(),
    licenseNumber: (body.licenseNumber ?? current.licenseNumber).trim(),
    nodeId: nextNodeId,
    molecule: (body.molecule ?? current.molecule).trim(),
    dosageForm: (body.dosageForm ?? current.dosageForm).trim(),
    certification: (body.certification ?? current.certification).trim(),
    moq: parsedMoq,
    publicationStatus: body.publicationStatus ?? current.publicationStatus,
    confidentialNotes: (body.confidentialNotes ?? current.confidentialNotes ?? '').trim(),
    updatedAt: new Date().toISOString(),
  };

  plants[idx] = updated;
  return res.json({ data: updated });
});

app.get('/api/admin/rfqs', requireAdminAuth, (_req, res) => {
  res.json({
    data: rfqs.map(enrichRfqWithPlant),
    isDemoData: true,
  });
});

const ALLOWED_RFQ_STATUSES = new Set(['New', 'Under Review', 'Contacted', 'Closed']);

app.patch('/api/admin/rfqs/:rfqId/status', requireAdminAuth, (req, res) => {
  const status = req.body?.status;
  if (!ALLOWED_RFQ_STATUSES.has(status)) {
    return res.status(400).json({
      error: 'Status must be one of: New, Under Review, Contacted, Closed.',
    });
  }

  const target = rfqs.find((r) => r.rfqId === req.params.rfqId);
  if (!target) {
    return res.status(404).json({ error: 'RFQ inquiry not found.' });
  }

  target.status = status;
  return res.json({ data: enrichRfqWithPlant(target) });
});

app.get('/api/admin/integrations/status', requireAdminAuth, (_req, res) => {
  const zoho = getZohoConfigStatus();
  res.json({
    zoho,
    approvedPublicFields: APPROVED_PUBLIC_FIELDS,
    restrictedConfidentialFields: [
      'realPlantName',
      'factoryAddress',
      'licenseNumber',
      'internalId',
      'confidentialNotes',
    ],
    syncHistory: syncHistory.slice(0, 10),
  });
});

app.post('/api/admin/integrations/sync-catalog', requireAdminAuth, async (_req, res) => {
  try {
    const result = await syncPublishedFormulationsToCommerce(plants);
    syncHistory.unshift({
      id: `SYNC-${Date.now()}`,
      flow: 'Flow A: Creator -> Commerce',
      mode: result.mode,
      syncedToZoho: result.syncedToZoho,
      publishedCount: result.publishedCount,
      timestamp: result.timestamp,
      message: result.message,
    });
    return res.json(result);
  } catch (err) {
    return res.status(502).json({
      error:
        err instanceof Error
          ? err.message
          : 'Failed to run catalog synchronization.',
    });
  }
});

app.listen(PORT, () => {
  const zoho = getZohoConfigStatus();
  console.log(
    `[JollyRx API] Listening on http://localhost:${PORT} (mode: ${zoho.activeMode})`
  );
});
