# JollyRx — Production Deployment Guide

This guide covers deploying the JollyRx React + Vite frontend and Express + Zoho Creator v2.1 backend securely to production.

---

## 1. Build & Production Start Commands

| Target | Build Command | Start Command | Output / Port |
| --- | --- | --- | --- |
| **Frontend (React + Vite)** | `npm run build` | Static hosting (`dist/`) | `dist/` |
| **Backend (Express API)** | `npm ci --omit=dev` (or `npm install`) | `npm start` (`node server/index.js`) | `PORT` (default `3001`) |
| **Single-Service (Combined)** | `npm install && npm run build` | `SERVE_STATIC=true npm start` | Express serves `dist/` + `/api/*` |

---

## 2. Production Security Guarantees

- **Zero Secrets in Frontend:** Only `VITE_API_BASE_URL` (public backend URL) is ever passed to the Vite build. `ZOHO_CLIENT_ID`, `ZOHO_CLIENT_SECRET`, and `ZOHO_REFRESH_TOKEN` exist strictly on the backend.
- **No Silent Demo Fallback in Production:** When `NODE_ENV=production`, `server/config/zohoConfig.js` enforces `zoho-live` mode. If any required Zoho Creator variable or `ZOHO_REDIRECT_URI` is missing, `/api/plants` and `/api/rfqs` strictly return `503 Service Unavailable`.
- **Confidential Data Isolation:** `GET /api/plants` requests only `Masked_Node_ID,Molecule,Dosage_Form,Certification,MOQ,Published_to_Commerce` via `field_config=custom` and strips Creator `ID`s via `toPublicFormulation()`. `Real_Plant_Name`, `Factory_Address`, and `License_Number` are never returned.
- **Reverse-Proxy Safe Rate Limiting:** `app.set('trust proxy', 1)` is enabled so rate limiting (`60 req/min` reads, `15 req/min` RFQs) tracks real client IPs behind Render, Railway, Cloud Run, or Nginx.

---

## 3. Required Environment Variables

### Backend (Render / Railway / Cloud Run / VPS)

```env
NODE_ENV=production
PORT=3001
ALLOWED_ORIGINS=https://<your-frontend-domain>
ADMIN_DEMO_PASSCODE=<strong_random_passcode>
ZOHO_INTEGRATION_MODE=zoho-live

ZOHO_ACCOUNTS_BASE_URL=https://accounts.zoho.in
ZOHO_API_BASE_URL=https://www.zohoapis.in
ZOHO_REDIRECT_URI=https://<your-backend-domain>/api/zoho/callback
ZOHO_CLIENT_ID=<your_zoho_client_id>
ZOHO_CLIENT_SECRET=<your_zoho_client_secret>
ZOHO_REFRESH_TOKEN=<your_zoho_refresh_token>

ZOHO_CREATOR_OWNER_NAME=uttamrajsingh423
ZOHO_CREATOR_APP_LINK_NAME=jollyrx-plant-vault
ZOHO_CREATOR_ENVIRONMENT=development
ZOHO_PLANT_FORM_LINK_NAME=Plant_Registration
ZOHO_PLANT_REPORT_LINK_NAME=Plant_Registration_Report
ZOHO_RFQ_FORM_LINK_NAME=RFQ_Inquiries
ZOHO_RFQ_REPORT_LINK_NAME=RFQ_Inquiries_Report
```

> **Note on `ZOHO_CREATOR_ENVIRONMENT`:** Keep `development` while your Zoho Creator app runs in the development environment; switch to `production` if/when you publish the Creator app to its Production environment.

### Frontend (Vercel / Netlify — Split Deployment Only)

```env
VITE_API_BASE_URL=https://<your-backend-domain>
```

*(For single-service deployment with `SERVE_STATIC=true`, leave `VITE_API_BASE_URL` unset so all `/api/*` requests use the same origin.)*

---

## 4. Zoho API Console Production Callback Setup

1. Open https://api-console.zoho.in/ → select your Server-based OAuth application.
2. Under **Authorized Redirect URIs**, add your production callback URL:
   ```text
   https://<your-backend-domain>/api/zoho/callback
   ```
3. Because your existing `ZOHO_REFRESH_TOKEN` is already valid for the same OAuth client, setting `ZOHO_REFRESH_TOKEN` in your production backend's environment variables works immediately without re-authorizing — and the production callback URL is ready if you ever need to re-authorize.

---

## 5. Post-Deployment Verification Checklist

```bash
# 1. Verify production status & zoho-live mode (zero secrets returned)
curl https://<your-backend-domain>/api/zoho/status

# 2. Verify live published plants (strictly 5 public fields, zero confidential data)
curl https://<your-backend-domain>/api/plants

# 3. Verify CORS allows your production frontend origin
curl -i -H "Origin: https://<your-frontend-domain>" https://<your-backend-domain>/api/plants

# 4. Verify RFQ creation in live Zoho Creator
curl -X POST https://<your-backend-domain>/api/rfqs \
  -H "Content-Type: application/json" \
  -d '{"buyerName":"Production Check","buyerEmail":"buyer@example.com","targetQuantity":10000,"nodeId":"NODE-BD-01"}'
```
