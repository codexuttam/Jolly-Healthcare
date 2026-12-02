# JollyRx — Zoho Creator & Zoho Commerce Integration Guide

This document describes the server-side integration architecture connecting **Zoho Creator** (Internal Plant Vault & RFQ Inquiries) with **Zoho Commerce** (Public Anonymized Formulation Catalog) for JollyRx.

## 1. Security & Privacy Boundary

- **Never** perform direct browser-to-Zoho API calls with OAuth tokens or client secrets.
- **Never** place Zoho credentials in `VITE_*` environment variables.
- All Zoho OAuth 2.0 token exchanges and API requests execute exclusively inside the Node.js server (`server/services/`).
- Public storefront endpoints (`/api/public/formulations`, `/api/public/formulations/:nodeId`) filter records through `toPublicFormulation()` in `server/utils/privacySanitizer.js`, projecting **only** the 5 approved public fields:
  - `nodeId` (Masked Node ID)
  - `molecule`
  - `dosageForm`
  - `certification`
  - `moq`
- Confidential fields (`realPlantName`, `factoryAddress`, `licenseNumber`, internal `id`, `confidentialNotes`) are physically stripped before leaving the internal boundary.

---

## 2. Required Zoho Account Setup

### A. Zoho Creator Application

Create a Zoho Creator application (default link name: `jollyrx-plant-vault`) containing two forms and their default reports:

1. **Form: `Plant_Registration`** (Report: `All_Plants`)
   - `Real_Plant_Name` (Single Line — Confidential)
   - `Factory_Address` (Multi Line — Confidential)
   - `License_Number` (Single Line — Confidential)
   - `Masked_Node_ID` (Single Line, Unique — Public)
   - `Molecule` (Single Line — Public)
   - `Dosage_Form` (Dropdown / Single Line — Public)
   - `Certification` (Single Line — Public)
   - `MOQ` (Number — Public)
   - `Publication_Status` (Dropdown: `Published`, `Draft`, `Unpublished`)

2. **Form: `RFQ_Inquiries`** (Report: `All_RFQ_Inquiries`)
   - `RFQ_ID` (Single Line, Unique)
   - `Buyer_Name` (Single Line)
   - `Buyer_Email` (Email)
   - `Target_Quantity` (Number)
   - `Masked_Node_ID` (Single Line or Lookup to `Plant_Registration.Masked_Node_ID`)
   - `Status` (Dropdown: `New`, `Under Review`, `Contacted`, `Closed`)

### B. Zoho Commerce Storefront

1. Create custom product fields in Zoho Commerce for public formulation attributes:
   - `cf_masked_node_id`
   - `cf_molecule`
   - `cf_dosage_form`
   - `cf_certification`
   - `cf_moq_units`
2. Locate your **Store Organization ID** (`X-com-zoho-store-organizationid`).
3. Disable retail checkout / Add to Cart in your Zoho Commerce theme and route product inquiry actions to your server-side RFQ endpoint (`POST /api/public/rfqs`).

### C. Zoho OAuth 2.0 Self-Client / Server-Based Client

Register a client in the [Zoho API Console](https://api-console.zoho.com/) (or regional equivalent such as `.in` / `.eu`) and generate a **Refresh Token** with the required scopes:

- `ZohoCreator.form.CREATE`
- `ZohoCreator.report.READ`
- `ZohoCreator.report.UPDATE`
- `ZohoCommerce.products.CREATE`
- `ZohoCommerce.products.UPDATE`

---

## 3. Environment Variables

Copy `.env.example` to `.env` on your server and populate the following variables:

| Variable | Purpose |
| --- | --- |
| `PORT` | Express API server port (default `3001`) |
| `ADMIN_DEMO_PASSCODE` | Internal admin demo gate passcode |
| `ZOHO_INTEGRATION_MODE` | `local-demo` (default) or `zoho-live` |
| `ZOHO_ACCOUNTS_DOMAIN` | Regional Zoho Accounts domain (`https://accounts.zoho.in`, `.com`, `.eu`) |
| `ZOHO_CLIENT_ID` | OAuth 2.0 Client ID |
| `ZOHO_CLIENT_SECRET` | OAuth 2.0 Client Secret |
| `ZOHO_REFRESH_TOKEN` | Long-lived OAuth 2.0 Refresh Token |
| `ZOHO_CREATOR_API_DOMAIN` | Regional Zoho Creator domain (`https://creator.zoho.in`, `.com`, `.eu`) |
| `ZOHO_CREATOR_ACCOUNT_OWNER` | Zoho Creator account owner name |
| `ZOHO_CREATOR_APP_LINK_NAME` | Zoho Creator application link name |
| `ZOHO_CREATOR_PLANT_REPORT` | Plant Vault report link name (`All_Plants`) |
| `ZOHO_CREATOR_PLANT_FORM` | Plant Registration form link name (`Plant_Registration`) |
| `ZOHO_CREATOR_RFQ_FORM` | RFQ Inquiries form link name (`RFQ_Inquiries`) |
| `ZOHO_CREATOR_RFQ_REPORT` | RFQ Inquiries report link name (`All_RFQ_Inquiries`) |
| `ZOHO_COMMERCE_API_DOMAIN` | Regional Zoho Commerce domain (`https://commerce.zoho.in`, `.com`) |
| `ZOHO_COMMERCE_ORG_ID` | Zoho Commerce Organization ID |

---

## 4. Integration Flows

### Flow A: Zoho Creator → Zoho Commerce (Catalog Synchronization)

Implemented in `server/services/zohoCommerceService.js`:

1. Filters `Published` plant records.
2. Runs each record through `toPublicFormulation()` to strip confidential attributes.
3. Constructs a Zoho Commerce Store API v1 payload (`POST {ZOHO_COMMERCE_API_DOMAIN}/store/api/v1/products`) keyed by `sku = nodeId`.
4. When `ZOHO_INTEGRATION_MODE=local-demo` or credentials are absent, executes a transparent local dry-run and displays the sanitized outbound payload preview without claiming a live Zoho sync.

### Flow B: Public Storefront / Commerce → Zoho Creator (RFQ Submission)

Implemented in `server/index.js` (`POST /api/public/rfqs`) and `server/services/zohoCreatorService.js`:

1. Validates `buyerName`, `buyerEmail`, `targetQuantity` (positive integer), and `nodeId`.
2. Prevents duplicate submissions within a 15-second window.
3. Generates a unique `RFQ_ID` (e.g. `RFQ-2026-0004`).
4. When `ZOHO_INTEGRATION_MODE=zoho-live` and Creator credentials are configured, posts to:
   `POST {ZOHO_CREATOR_API_DOMAIN}/creator/v2.1/data/{owner}/{app}/form/{rfqForm}`.
5. Maps the RFQ internally to the confidential plant via `Masked_Node_ID`.
