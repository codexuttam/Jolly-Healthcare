import { useEffect, useState } from 'react';
import {
  GitBranch,
  CheckCircle2,
  XCircle,
  RefreshCw,
  ArrowRight,
  Lock,
  Globe,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import { AdminLayout } from '../components/layout/AdminLayout';
import { FieldVisibilityBadge, StatusBadge } from '../components/common/StatusBadge';
import {
  fetchIntegrationStatus,
  triggerCatalogSync,
} from '../services/creatorService';
import { formatDateTime } from '../utils/formatters';

export function Integrations() {
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [syncing, setSyncing] = useState(false);
  const [lastSyncResult, setLastSyncResult] = useState(null);

  async function loadStatus() {
    setLoading(true);
    setError('');
    try {
      const res = await fetchIntegrationStatus();
      setStatus(res);
    } catch (err) {
      setError(err.message || 'Failed to load integration status.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadStatus();
  }, []);

  async function handleRunSync() {
    setSyncing(true);
    setError('');
    try {
      const result = await triggerCatalogSync();
      setLastSyncResult(result);
      await loadStatus();
    } catch (err) {
      setError(err.message || 'Catalog synchronization failed.');
    } finally {
      setSyncing(false);
    }
  }

  return (
    <AdminLayout
      title="Zoho Integration Architecture"
      subtitle="Server-side OAuth 2.0 readiness, Creator-to-Commerce sanitization, and RFQ routing status"
    >
      {loading ? (
        <div className="py-20 flex items-center justify-center gap-3 text-sm text-[#656D78]">
          <Loader2 className="w-5 h-5 text-[#B51226] animate-spin" />
          <span>Inspecting server-side integration status...</span>
        </div>
      ) : error && !status ? (
        <div className="surface-panel p-6 flex items-start gap-3 text-sm text-[#A80F20]">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="surface-panel p-6 border-t-2 border-t-[#B51226] flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2.5">
                <GitBranch className="w-5 h-5 text-[#B51226]" />
                <h2 className="text-base font-semibold text-[#171B22]">
                  Active Integration Runtime
                </h2>
                <StatusBadge
                  status={status.zoho.activeMode}
                  label={
                    status.zoho.activeMode === 'zoho-live'
                      ? 'Zoho Live Connected'
                      : 'Local Demo Mode (Zoho Credentials Not Configured)'
                  }
                />
              </div>
              <p className="text-xs text-[#656D78] max-w-2xl leading-relaxed">
                {status.zoho.activeMode === 'zoho-live'
                  ? 'Server-side Zoho OAuth 2.0 credentials are active. Outbound Creator and Commerce requests execute against your configured Zoho data center.'
                  : 'No live Zoho API credentials are configured on the server. All catalog reads, RFQ submissions, and sync checks operate transparently against the local prototype datastore — no live Zoho API calls are simulated as successful.'}
              </p>
            </div>

            <button
              type="button"
              onClick={handleRunSync}
              disabled={syncing}
              className="btn-primary inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md text-sm shrink-0"
            >
              {syncing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Running Flow A...
                </>
              ) : (
                <>
                  <RefreshCw className="w-4 h-4" />
                  {status.zoho.activeMode === 'zoho-live'
                    ? 'Sync Catalog to Zoho Commerce'
                    : 'Run Flow A Sanitization Dry-Run'}
                </>
              )}
            </button>
          </div>

          {error && (
            <div className="p-4 rounded-md bg-[#B51226]/8 border border-[#B51226]/30 flex items-start gap-2.5 text-xs text-[#A80F20]">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="surface-panel p-6 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-bold text-[#B51226]">
                  FLOW A
                </span>
                <FieldVisibilityBadge visibility="public" />
              </div>
              <h3 className="text-base font-semibold text-[#171B22] flex items-center gap-2">
                Zoho Creator <ArrowRight className="w-4 h-4 text-[#B51226]" /> Zoho Commerce
              </h3>
              <p className="text-xs text-[#656D78] leading-relaxed">
                Reads published records from the internal Zoho Creator Plant Vault, strips
                all confidential attributes via{' '}
                <code className="font-mono font-semibold text-[#171B22]">
                  toPublicFormulation()
                </code>
                , and publishes only the five approved fields to Zoho Commerce Store API v1.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <div className="p-3 rounded-md bg-[#F4F5F6] border border-[#E8EAED]">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#171B22] mb-2">
                    <Globe className="w-3.5 h-3.5 text-[#B51226]" /> Approved Outbound Fields
                  </div>
                  <ul className="space-y-1 text-xs font-mono text-[#171B22]">
                    {status.approvedPublicFields.map((f) => (
                      <li key={f}>{f}</li>
                    ))}
                  </ul>
                </div>

                <div className="p-3 rounded-md bg-[#F4F5F6] border border-[#DDE0E4]">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#A80F20] mb-2">
                    <Lock className="w-3.5 h-3.5" /> Physically Stripped
                  </div>
                  <ul className="space-y-1 text-xs font-mono text-[#656D78]">
                    {status.restrictedConfidentialFields.map((f) => (
                      <li key={f}>{f}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            <div className="surface-panel p-6 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-bold text-[#B51226]">
                  FLOW B
                </span>
                <StatusBadge status="local-demo" label="Server-Side API" />
              </div>
              <h3 className="text-base font-semibold text-[#171B22] flex items-center gap-2">
                Public Storefront <ArrowRight className="w-4 h-4 text-[#B51226]" /> Zoho Creator
              </h3>
              <p className="text-xs text-[#656D78] leading-relaxed">
                Public RFQ submissions POST to our server-side endpoint{' '}
                <code className="font-mono font-semibold text-[#171B22]">
                  POST /api/public/rfqs
                </code>
                , which validates fields, prevents duplicate requests, and writes to Zoho
                Creator API v2.1 (
                <code className="font-mono font-semibold text-[#171B22]">RFQ_Inquiries</code>
                ) keyed by{' '}
                <code className="font-mono font-semibold text-[#B51226]">
                  Masked_Node_ID
                </code>
                .
              </p>

              <div className="p-3 rounded-md bg-[#F4F5F6] border border-[#E8EAED] space-y-1.5 text-xs">
                <div className="font-semibold text-[#171B22]">
                  Required Zoho OAuth 2.0 Scopes
                </div>
                <div className="font-mono text-[11px] text-[#656D78] space-y-1">
                  <div>ZohoCreator.form.CREATE</div>
                  <div>ZohoCreator.report.READ</div>
                  <div>ZohoCreator.report.UPDATE</div>
                  <div>ZohoCommerce.products.CREATE</div>
                  <div>ZohoCommerce.products.UPDATE</div>
                </div>
              </div>
            </div>
          </div>

          {lastSyncResult && (
            <div className="surface-panel p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-semibold text-[#171B22]">
                    Latest Flow A Execution Output
                  </h3>
                  <p className="text-xs text-[#656D78] mt-0.5">{lastSyncResult.message}</p>
                </div>
                <StatusBadge
                  status={lastSyncResult.mode}
                  label={
                    lastSyncResult.syncedToZoho
                      ? 'Synced to Zoho Commerce'
                      : 'Local Demo Dry-Run (Not Sent to Zoho)'
                  }
                />
              </div>

              {lastSyncResult.previewPayloads && (
                <div>
                  <div className="text-xs font-medium text-[#656D78] mb-2">
                    Sanitized Outbound Payload Preview ({lastSyncResult.publishedCount}{' '}
                    published formulations — zero confidential fields included):
                  </div>
                  <pre className="p-4 rounded-md bg-[#F4F5F6] border border-[#DDE0E4] text-[11px] font-mono text-[#171B22] overflow-x-auto max-h-72">
                    {JSON.stringify(lastSyncResult.previewPayloads, null, 2)}
                  </pre>
                </div>
              )}
            </div>
          )}

          <div className="surface-panel p-6 space-y-4">
            <div>
              <h3 className="text-sm font-semibold text-[#171B22]">
                Server-Side Environment Variable Checklist
              </h3>
              <p className="text-xs text-[#656D78] mt-0.5">
                Boolean presence check only. Secret values are never serialized to the
                browser. Configure these variables in{' '}
                <code className="font-mono text-[#171B22]">.env</code> using{' '}
                <code className="font-mono text-[#171B22]">.env.example</code>.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {Object.entries(status.zoho.envChecks).map(([key, isSet]) => (
                <div
                  key={key}
                  className="p-3 rounded-md bg-[#F4F5F6] border border-[#E8EAED] flex items-center justify-between gap-2"
                >
                  <span className="font-mono text-[11px] text-[#171B22] truncate">
                    {key}
                  </span>
                  {isSet ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#171B22] shrink-0">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#B51226]" /> Set
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[11px] text-[#656D78] shrink-0">
                      <XCircle className="w-3.5 h-3.5 text-[#AEB4BC]" /> Missing
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>

          {status.syncHistory && status.syncHistory.length > 0 && (
            <div className="surface-panel p-6 space-y-3">
              <h3 className="text-sm font-semibold text-[#171B22]">
                Recent Synchronization Events
              </h3>
              <div className="divide-y divide-[#E8EAED] text-xs">
                {status.syncHistory.map((entry) => (
                  <div
                    key={entry.id}
                    className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                  >
                    <div>
                      <span className="font-semibold text-[#171B22]">{entry.flow}</span>
                      <span className="mx-2 text-[#DDE0E4]">|</span>
                      <span className="text-[#656D78]">{entry.message}</span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <StatusBadge
                        status={entry.mode}
                        label={entry.syncedToZoho ? 'Zoho Live' : 'Local Dry-Run'}
                      />
                      <span className="text-[#656D78]">
                        {formatDateTime(entry.timestamp)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </AdminLayout>
  );
}
