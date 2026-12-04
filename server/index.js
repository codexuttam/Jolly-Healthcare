import dotenv from 'dotenv';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { ROOT_ENV_PATH } from './config/zohoConfig.js';

// Load environment variables from the exact same root .env file used by OAuth callback persistence
dotenv.config({ path: ROOT_ENV_PATH });
import { initialDemoPlants } from './data/demoPlants.js';
import { initialDemoRFQs } from './data/demoRFQs.js';
import {
  APPROVED_PUBLIC_FIELDS,
  toPublicFormulation,
  validateRFQPayload,
} from './utils/privacySanitizer.js';
import {
  buildZohoAuthUrl,
  exchangeAuthorizationCode,
  getZohoConfigStatus,
  getZohoOAuthStatusSummary,
  verifyAndConsumeOAuthState,
} from './services/zohoAuth.js';
import {
  createRFQInZohoCreator,
  getPublishedPlantByNodeIdFromCreator,
  getPublishedPlantsFromCreator,
  resolvePublishedPlantCreatorRecord,
} from './services/zohoCreatorService.js';
import { syncPublishedFormulationsToCommerce } from './services/zohoCommerceService.js';
import { createRateLimiter } from './middleware/rateLimiter.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DIST_DIR = path.resolve(__dirname, '..', 'dist');

const app = express();
const PORT = Number(process.env.PORT) || 3001;
const IS_VERCEL = process.env.VERCEL === '1';
const IS_PRODUCTION =
  (process.env.NODE_ENV || '').trim().toLowerCase() === 'production' || IS_VERCEL;
const ADMIN_PASSCODE = process.env.ADMIN_DEMO_PASSCODE || 'jollyrx-internal-2026';

// Trust reverse-proxy headers (Vercel, Render, Railway, Cloud Run, Nginx) for accurate IP rate limiting
app.set('trust proxy', 1);

// Environment-driven CORS (supports comma-separated ALLOWED_ORIGINS / FRONTEND_ORIGIN + VERCEL_URL)
function getAllowedOrigins() {
  const raw = (
    process.env.ALLOWED_ORIGINS ||
    process.env.FRONTEND_ORIGIN ||
    (IS_PRODUCTION ? '' : 'http://localhost:5173')
  ).trim();

  const origins = new Set(
    raw
      .split(',')
      .map((origin) => origin.trim().replace(/\/+$/, ''))
      .filter(Boolean)
  );

  if (process.env.VERCEL_URL) {
    origins.add(`https://${process.env.VERCEL_URL.trim().replace(/\/+$/, '')}`);
  }

  return origins;
}

app.use((req, res, next) => {
  const origin = (req.headers.origin || '').trim().replace(/\/+$/, '');
  const allowedOrigins = getAllowedOrigins();

  if (origin && allowedOrigins.has(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader(
      'Access-Control-Allow-Methods',
      'GET, POST, PUT, PATCH, DELETE, OPTIONS'
    );
    res.setHeader(
      'Access-Control-Allow-Headers',
      'Content-Type, Authorization, x-jollyrx-admin-token'
    );
  }
  if (req.method === 'OPTIONS') {
    return res.sendStatus(204);
  }
  return next();
});

app.use(express.json({ limit: '256kb' }));

// Rate limiters for public endpoints
const publicReadLimiter = createRateLimiter({
  windowMs: 60_000,
  maxRequests: 60,
  message: 'Too many catalog requests. Please wait a minute and try again.',
});

const publicRfqLimiter = createRateLimiter({
  windowMs: 60_000,
  maxRequests: 15,
  message: 'Too many quotation requests from this IP. Please wait a minute before retrying.',
});

// In-memory local fallback store (used ONLY when Zoho Creator credentials are absent and mode !== zoho-live)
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
      success: false,
      error:
        'Unauthorized. Authenticate with the internal JollyRx Admin Console to access confidential records.',
    });
  }
  return next();
}

// ---------------------------------------------------------------------------
// PUBLIC HEALTH CHECK
// ---------------------------------------------------------------------------
app.get('/api/health', (_req, res) => {
  const zoho = getZohoConfigStatus();
  res.json({
    status: 'ok',
    service: 'jollyrx-api',
    integrationMode: zoho.activeMode,
    creatorConfigured: zoho.creatorReady,
    timestamp: new Date().toISOString(),
  });
});

// ---------------------------------------------------------------------------
// ZOHO OAUTH 2.0 ROUTES (India Data Centre: https://accounts.zoho.in)
//   GET /api/zoho/auth      -> Redirects to Zoho consent screen (offline access + state)
//   GET /api/zoho/callback  -> Validates state, exchanges code for access & refresh tokens
//   GET /api/zoho/status    -> Safe boolean OAuth & configuration readiness (zero secrets)
// ---------------------------------------------------------------------------
app.get('/api/zoho/auth', (_req, res) => {
  try {
    const authUrl = buildZohoAuthUrl();
    return res.redirect(302, authUrl);
  } catch (err) {
    return res.status(503).json({
      success: false,
      error:
        err instanceof Error
          ? err.message
          : 'Zoho OAuth client is not configured.',
    });
  }
});

app.get('/api/zoho/callback', async (req, res) => {
  const oauthError = req.query.error ? String(req.query.error) : '';
  if (oauthError) {
    return res.status(400).json({
      success: false,
      error: `Zoho authorization denied or failed: ${oauthError}`,
    });
  }

  const state = typeof req.query.state === 'string' ? req.query.state : '';
  if (!verifyAndConsumeOAuthState(state)) {
    return res.status(400).json({
      success: false,
      error:
        'Invalid or expired OAuth state parameter. Restart authorization via GET /api/zoho/auth.',
    });
  }

  const code = typeof req.query.code === 'string' ? req.query.code.trim() : '';
  if (!code) {
    return res.status(400).json({
      success: false,
      error: 'Missing authorization code from Zoho callback.',
    });
  }

  try {
    const summary = await exchangeAuthorizationCode(code);
    return res.status(200).json({
      success: true,
      message:
        'Zoho OAuth authorization succeeded. Tokens are stored securely on the backend.',
      data: summary,
    });
  } catch (err) {
    return res.status(502).json({
      success: false,
      error:
        err instanceof Error
          ? err.message
          : 'Failed to exchange Zoho authorization code.',
    });
  }
});

app.get('/api/zoho/status', (_req, res) => {
  res.json({
    success: true,
    data: getZohoOAuthStatusSummary(),
  });
});

// ---------------------------------------------------------------------------
// PUBLIC PLANT CATALOGUE ENDPOINTS
//   GET /api/plants              (alias: GET /api/public/formulations)
//   GET /api/plants/:nodeId      (alias: GET /api/public/formulations/:nodeId)
// ---------------------------------------------------------------------------
async function handleGetPublishedPlants(_req, res) {
  const zoho = getZohoConfigStatus();

  if (zoho.activeMode === 'zoho-misconfigured') {
    return res.status(503).json({
      success: false,
      error: `Zoho Creator live mode is enabled, but required environment variables are missing: ${zoho.missingCreatorVars.join(', ')}.`,
    });
  }

  if (zoho.activeMode === 'zoho-live') {
    try {
      const data = await getPublishedPlantsFromCreator();
      return res.json({
        success: true,
        mode: 'zoho-live',
        data,
      });
    } catch (err) {
      return res.status(502).json({
        success: false,
        error:
          err instanceof Error
            ? err.message
            : 'Unable to retrieve published formulations from Zoho Creator.',
      });
    }
  }

  const publicCatalog = plants
    .filter((plant) => plant.publicationStatus === 'Published')
    .map(toPublicFormulation);

  return res.json({
    success: true,
    mode: 'local-demo',
    isDemoData: true,
    data: publicCatalog,
  });
}

async function handleGetPublishedPlantByNodeId(req, res) {
  const requestedNodeId = String(req.params.nodeId || '').trim().toUpperCase();
  if (!requestedNodeId) {
    return res.status(400).json({
      success: false,
      error: 'A valid Masked Node ID is required.',
    });
  }

  const zoho = getZohoConfigStatus();

  if (zoho.activeMode === 'zoho-misconfigured') {
    return res.status(503).json({
      success: false,
      error: `Zoho Creator live mode is enabled, but required environment variables are missing: ${zoho.missingCreatorVars.join(', ')}.`,
    });
  }

  if (zoho.activeMode === 'zoho-live') {
    try {
      const plant = await getPublishedPlantByNodeIdFromCreator(requestedNodeId);
      if (!plant) {
        return res.status(404).json({
          success: false,
          error: `No published formulation found for Node ID "${requestedNodeId}".`,
        });
      }
      return res.json({
        success: true,
        mode: 'zoho-live',
        data: plant,
      });
    } catch (err) {
      return res.status(502).json({
        success: false,
        error:
          err instanceof Error
            ? err.message
            : 'Unable to retrieve formulation from Zoho Creator.',
      });
    }
  }

  const match = plants.find(
    (plant) =>
      plant.publicationStatus === 'Published' &&
      plant.nodeId.toUpperCase() === requestedNodeId
  );

  if (!match) {
    return res.status(404).json({
      success: false,
      error: `No published formulation found for Node ID "${requestedNodeId}".`,
    });
  }

  return res.json({
    success: true,
    mode: 'local-demo',
    isDemoData: true,
    data: toPublicFormulation(match),
  });
}

app.get('/api/plants', publicReadLimiter, handleGetPublishedPlants);
app.get('/api/plants/:nodeId', publicReadLimiter, handleGetPublishedPlantByNodeId);
app.get('/api/public/formulations', publicReadLimiter, handleGetPublishedPlants);
app.get('/api/public/formulations/:nodeId', publicReadLimiter, handleGetPublishedPlantByNodeId);

// ---------------------------------------------------------------------------
// PUBLIC RFQ SUBMISSION ENDPOINT
//   POST /api/rfqs               (alias: POST /api/public/rfqs)
// ---------------------------------------------------------------------------
async function handleSubmitRFQ(req, res) {
  const validation = validateRFQPayload(req.body);
  if (!validation.isValid) {
    return res.status(400).json({
      success: false,
      error: 'Please correct the highlighted fields before submitting.',
      fieldErrors: validation.errors,
    });
  }

  const { buyerName, buyerEmail, targetQuantity, nodeId } = validation.sanitized;
  const normalizedNodeId = nodeId.toUpperCase();

  // Prevent accidental duplicate submissions within 15 seconds
  const dedupeKey = `${buyerEmail.toLowerCase()}|${normalizedNodeId}|${targetQuantity}`;
  const lastSubmitted = recentSubmissionKeys.get(dedupeKey);
  if (lastSubmitted && Date.now() - lastSubmitted < 15_000) {
    return res.status(409).json({
      success: false,
      error:
        'A duplicate quotation request with identical details was just submitted. Please wait a moment before submitting again.',
    });
  }

  const zoho = getZohoConfigStatus();

  if (zoho.activeMode === 'zoho-misconfigured') {
    return res.status(503).json({
      success: false,
      error: `Zoho Creator live mode is enabled, but required environment variables are missing: ${zoho.missingCreatorVars.join(', ')}.`,
    });
  }

  // LIVE ZOHO CREATOR FLOW
  if (zoho.activeMode === 'zoho-live') {
    try {
      // 1. Resolve Masked_Node_ID -> actual Creator Plant_Registration record ID
      //    and verify Published_to_Commerce == true
      const resolved = await resolvePublishedPlantCreatorRecord(normalizedNodeId);
      if (!resolved) {
        return res.status(404).json({
          success: false,
          error: `Selected Masked Node ID "${normalizedNodeId}" does not exist or is not currently published.`,
        });
      }

      // 2. Create record in Zoho Creator RFQ_Inquiries with Lookup ID + Status "New"
      //    (existing RFQ_Inquiry_On_Create workflow runs automatically)
      await createRFQInZohoCreator({
        buyerName,
        buyerEmail,
        targetQuantity,
        creatorRecordId: resolved.creatorRecordId,
      });

      recentSubmissionKeys.set(dedupeKey, Date.now());
      const rfqReference = `RFQ-${new Date().getFullYear()}-${crypto
        .randomBytes(3)
        .toString('hex')
        .toUpperCase()}`;

      // 3. Return strictly public confirmation with RFQ reference (NEVER expose Creator record ID or plant details)
      return res.status(201).json({
        success: true,
        message:
          'Your quote request has been submitted successfully. Our team will contact you shortly.',
        mode: 'zoho-live',
        syncedToZoho: true,
        rfqId: rfqReference,
        data: {
          rfqReference,
          nodeId: resolved.nodeId,
          status: 'New',
        },
      });
    } catch (err) {
      return res.status(502).json({
        success: false,
        error:
          err instanceof Error
            ? err.message
            : 'Failed to submit quotation request to Zoho Creator.',
      });
    }
  }

  // LOCAL DEMO FALLBACK (only when Zoho credentials are not configured)
  const targetPlant = plants.find(
    (plant) =>
      plant.publicationStatus === 'Published' &&
      plant.nodeId.toUpperCase() === normalizedNodeId
  );

  if (!targetPlant) {
    return res.status(404).json({
      success: false,
      error: `Selected Masked Node ID "${normalizedNodeId}" does not exist or is not currently published.`,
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
    source: 'local-demo',
    isDemoData: true,
  };

  rfqs.unshift(newRfq);
  recentSubmissionKeys.set(dedupeKey, Date.now());

  return res.status(201).json({
    success: true,
    message:
      'Your quote request has been submitted successfully. Our team will contact you shortly.',
    mode: 'local-demo',
    syncedToZoho: false,
    rfqId: newRfq.rfqId,
    data: {
      nodeId: newRfq.nodeId,
      status: 'New',
    },
  });
}

app.post('/api/rfqs', publicRfqLimiter, handleSubmitRFQ);
app.post('/api/public/rfqs', publicRfqLimiter, handleSubmitRFQ);

// ---------------------------------------------------------------------------
// INTERNAL ADMIN AUTHENTICATION
// ---------------------------------------------------------------------------
app.post('/api/admin/login', (req, res) => {
  const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
  if (!passcode || passcode !== ADMIN_PASSCODE) {
    return res.status(401).json({
      success: false,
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
      success: false,
      error: 'All plant identity and formulation fields are required.',
    });
  }

  const parsedMoq = Number(moq);
  if (!Number.isInteger(parsedMoq) || parsedMoq <= 0) {
    return res.status(400).json({
      success: false,
      error: 'MOQ must be a positive integer.',
    });
  }

  const normalizedNodeId = nodeId.trim().toUpperCase();
  if (plants.some((p) => p.nodeId.toUpperCase() === normalizedNodeId)) {
    return res.status(409).json({
      success: false,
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
    return res.status(404).json({ success: false, error: 'Plant record not found.' });
  }

  const current = plants[idx];
  const body = req.body || {};
  const nextNodeId = (body.nodeId ?? current.nodeId).trim().toUpperCase();

  if (
    nextNodeId !== current.nodeId.toUpperCase() &&
    plants.some((p) => p.nodeId.toUpperCase() === nextNodeId)
  ) {
    return res.status(409).json({
      success: false,
      error: `Masked Node ID "${nextNodeId}" is already assigned to another plant.`,
    });
  }

  const parsedMoq = Number(body.moq ?? current.moq);
  if (!Number.isInteger(parsedMoq) || parsedMoq <= 0) {
    return res.status(400).json({ success: false, error: 'MOQ must be a positive integer.' });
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
      success: false,
      error: 'Status must be one of: New, Under Review, Contacted, Closed.',
    });
  }

  const target = rfqs.find((r) => r.rfqId === req.params.rfqId);
  if (!target) {
    return res.status(404).json({ success: false, error: 'RFQ inquiry not found.' });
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
      'ID (Creator Record ID)',
      'Real_Plant_Name',
      'Factory_Address',
      'License_Number',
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
      success: false,
      error:
        err instanceof Error
          ? err.message
          : 'Failed to run catalog synchronization.',
    });
  }
});

// ---------------------------------------------------------------------------
// Optional Same-Origin Static Frontend Serving (when SERVE_STATIC=true)
// ---------------------------------------------------------------------------
if (process.env.SERVE_STATIC === 'true' && fs.existsSync(DIST_DIR)) {
  app.use(express.static(DIST_DIR));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/')) return next();
    return res.sendFile(path.join(DIST_DIR, 'index.html'));
  });
}

// ---------------------------------------------------------------------------
// Global JSON Error Handler (never leaks secrets or stack traces)
// ---------------------------------------------------------------------------
app.use((err, _req, res, _next) => {
  if (err?.type === 'entity.parse.failed') {
    return res.status(400).json({
      success: false,
      error: 'Invalid JSON request payload.',
    });
  }
  return res.status(500).json({
    success: false,
    error: 'Internal server error.',
  });
});

if (!IS_VERCEL) {
  app.listen(PORT, () => {
    const zoho = getZohoConfigStatus();
    console.log(
      `[JollyRx API] Listening on port ${PORT} (env: ${IS_PRODUCTION ? 'production' : 'development'}, mode: ${zoho.activeMode})`
    );
  });
}

export default app;
