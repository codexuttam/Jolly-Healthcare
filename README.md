# JollyRx — B2B Pharmaceutical Contract Manufacturing Platform

JollyRx is a privacy-first B2B pharmaceutical contract manufacturing (CDMO) prototype demonstrating a strict **Masked Manufacturer Architecture**. It separates an authenticated internal **Plant Vault** from a public, anonymized **Formulation Catalog** and a direct **Request for Quotation (RFQ)** workflow.

> **Prototype Data Notice:** All formulations, manufacturing facilities, license numbers, and initial RFQ records in this repository are fictional demonstration data. They do not represent real pharmaceutical manufacturers, verified regulatory approvals, or commercial medicines.

## Key Capabilities

- **Public Storefront (`/`, `/catalog`, `/catalog/:nodeId`)**
  - Minimal white, chrome silver, and primary red enterprise UI (`#F7F8FA`, `#FFFFFF`, `#C5C9D0`, `#D9DDE3`, `#171B24`, `#626B78`, `#C8101E`) with signature animated SVG metallic silver waves.
  - Displays three fictional masked formulations (`NODE-BD-01` Paracetamol, `NODE-GJ-02` Amoxicillin, `NODE-MH-03` Metformin).
  - No retail pricing, shopping cart, or checkout — strictly B2B RFQ sourcing.
  - Enforces a server-side privacy sanitizer (`server/utils/privacySanitizer.js`) so confidential plant names, addresses, and license numbers are never exposed in public API responses or frontend bundles.
- **Direct RFQ Workflow (`RFQModal`)**
  - Automatically populates and locks the selected `Masked Node ID`.
  - Validates buyer name, email format, and positive integer target quantity on both client and server.
  - Prevents duplicate submissions, generates a unique RFQ reference (`RFQ-2026-XXXX`), and confirms submission only after backend acknowledgement.
- **Internal Admin Console (`/admin`, `/admin/plants`, `/admin/formulations`, `/admin/rfqs`, `/admin/integrations`, `/admin/settings`)**
  - Protected behind an internal authentication boundary (demo passcode: `jollyrx-internal-2026`).
  - **Plant Vault:** Search, filter, inspect, add, and edit confidential plant records with explicit visual indicators for confidential vs. public fields.
  - **RFQ Management:** Inspect incoming inquiries, update workflow statuses (`New`, `Under Review`, `Contacted`, `Closed`), and view resolved internal plant mappings by `Masked Node ID`.
  - **Integration Status:** Inspect server-side Zoho OAuth 2.0 readiness, Flow A (`Creator -> Commerce`) & Flow B (`Commerce -> Creator`) boundaries, and execute a local sanitization dry-run.

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. (Optional) Copy environment template for Zoho configuration
cp .env.example .env

# 3. Run both Express API (port 3001) and Vite frontend (port 5173)
npm run dev
```

- **Public Storefront:** `http://localhost:5173/`
- **Public Catalog:** `http://localhost:5173/catalog`
- **Internal Admin Console:** `http://localhost:5173/admin` (Demo passcode: `jollyrx-internal-2026`)

## Production Build

```bash
npm run build
```

## Zoho Integration Documentation

See [docs/ZOHO_INTEGRATION.md](./docs/ZOHO_INTEGRATION.md) and [.env.example](./.env.example) for complete Zoho OAuth 2.0, Zoho Creator API v2.1, and Zoho Commerce Store API v1 configuration steps.
