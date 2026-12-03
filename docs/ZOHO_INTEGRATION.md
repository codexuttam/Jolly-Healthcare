# JollyRx — Zoho Creator Integration Guide (India Data Centre)

This guide documents the live server-side integration between the JollyRx Express backend (`server/`) and your Zoho Creator application **`JollyRx Plant Vault`** using **Zoho Creator API v2.1** and **Zoho OAuth 2.0 (India DC)**.

---

## 1. Architecture & Data Flow

```text
Browser (React + Vite)
   │  GET  /api/plants
   │  GET  /api/plants/:nodeId
   │  POST /api/rfqs   { buyerName, buyerEmail, targetQuantity, nodeId }
   ▼
Express Backend (server/index.js)
   │  1. Rate limiting & strict input validation
   │  2. OAuth 2.0 refresh_token -> access_token (https://accounts.zoho.in/oauth/v2/token)
   │  3. Reads Plant_Registration report via v2.1 pagination (record_cursor)
   │  4. Filters Published_to_Commerce == true & strips all confidential fields + Creator IDs
   │  5. For RFQs: resolves Masked_Node_ID -> internal Creator record ID, then POSTs to RFQ_Inquiries
   ▼
Zoho Creator API v2.1 (https://www.zohoapis.in/creator/v2.1/data/{owner}/{app}/...)
   │  - Plant_Registration (Report: ZOHO_PLANT_REPORT_LINK_NAME)
   │  - RFQ_Inquiries      (Form:   ZOHO_RFQ_FORM_LINK_NAME)
   │  - Triggers existing RFQ_Inquiry_On_Create workflow automatically
```

---

## 2. Zoho OAuth 2.0 Setup (India Region)

1. Open the India Zoho API Console: https://api-console.zoho.in/
2. Create a **Self Client** (fastest for server-side backend integrations) or **Server-based Application**.
3. Copy your **Client ID** (`ZOHO_CLIENT_ID`) and **Client Secret** (`ZOHO_CLIENT_SECRET`).
4. Under **Generate Code**, enter the minimum required scopes:
   ```text
   ZohoCreator.report.READ,ZohoCreator.form.CREATE
   ```
   Choose a duration (e.g. 10 minutes), enter a scope description (e.g. `JollyRx Plant Vault backend`), and click **Create** to obtain a temporary `grant_token` (`code`).
5. Exchange the `grant_token` once for a permanent `refresh_token`:
   ```bash
   curl -X POST "https://accounts.zoho.in/oauth/v2/token" \
     -d "grant_type=authorization_code" \
     -d "client_id=YOUR_CLIENT_ID" \
     -d "client_secret=YOUR_CLIENT_SECRET" \
     -d "code=YOUR_GRANT_TOKEN"
   ```
6. Copy the returned `refresh_token` into `ZOHO_REFRESH_TOKEN` in `.env`.

---

## 3. Finding Your Exact Zoho Creator Link Names

In Zoho Creator (`JollyRx Plant Vault`), go to **Edit this application → Settings → Link Names** and verify:

- **Account Owner Name** → `ZOHO_CREATOR_OWNER_NAME` (visible in the Creator URL right after `creatorapp.zoho.in/<owner>/<app>/...`)
- **Application Link Name** → `ZOHO_CREATOR_APP_LINK_NAME`
- **Plant Form Link Name** → `ZOHO_PLANT_FORM_LINK_NAME` (`Plant_Registration`)
- **Plant Report Link Name** → `ZOHO_PLANT_REPORT_LINK_NAME` (Zoho Creator API v2.1 reads records from a **Report**, typically `All_Plant_Registrations` or `Plant_Registration_Report` — copy the exact report link name here!)
- **RFQ Form Link Name** → `ZOHO_RFQ_FORM_LINK_NAME` (`RFQ_Inquiries`)

---

## 4. Lookup Field & Workflow Notes

- **Lookup Field (`Masked_Node_ID` in `RFQ_Inquiries`):**  
  When `POST /api/rfqs` receives `"nodeId": "NODE-BD-01"`, the backend queries `Plant_Registration` fresh, verifies `Published_to_Commerce == true`, extracts the internal Creator record `ID`, and submits `Masked_Node_ID: "<creator_record_id>"` to Zoho Creator API v2.1. The Creator record ID is **never** sent to or trusted from the browser.
- **Workflow Execution (`RFQ_Inquiry_On_Create`):**  
  In Zoho Creator API v2.1, form workflows execute **by default** when `skip_workflow` is omitted. Our backend intentionally omits `skip_workflow`, so your existing admin notification and buyer acknowledgement emails fire automatically.
- **Check `RFQ_Status_Update` Workflow Trigger:**  
  In Zoho Creator, an "Edited" workflow triggers on **every** record edit unless narrowed to the `Status` field. Verify in **Workflows → `RFQ_Status_Update`** that the trigger is set to **"Edited of field → `Status`"** (or checks `input.Status != old.Status`) so non-status edits do not send duplicate emails.

---

## 5. Public Backend API Reference

### `GET /api/plants`
Returns all published formulations (strictly 5 public fields).

```json
{
  "success": true,
  "mode": "zoho-live",
  "data": [
    {
      "nodeId": "NODE-BD-01",
      "molecule": "Paracetamol",
      "dosageForm": "Tablets",
      "certification": "WHO-GMP",
      "moq": 10000
    }
  ]
}
```

### `GET /api/plants/:nodeId`
Returns a single published formulation or `404` if not found / unpublished.

### `POST /api/rfqs`
Request:
```json
{
  "buyerName": "Rahul Sharma",
  "buyerEmail": "rahul@example.com",
  "targetQuantity": 25000,
  "nodeId": "NODE-BD-01"
}
```

Success Response (`201 Created`):
```json
{
  "success": true,
  "message": "Your quote request has been submitted successfully. Our team will contact you shortly.",
  "mode": "zoho-live",
  "syncedToZoho": true,
  "data": {
    "nodeId": "NODE-BD-01",
    "status": "New"
  }
}
```
