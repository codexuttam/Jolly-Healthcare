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
        <div className="py-20 flex items-center justify-center gap-3 text-sm text-[#A8B5C9]">
          <Loader2 className="w-5 h-5 text-[#35BDF2] animate-spin" />
          <span>Inspecting server-side integration status...</span>
        </div>
      ) : error && !status ? (
        <div className="surface-panel p-6 flex items-start gap-3 text-sm text-rose-200">
          <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Active Mode Banner */}
          <div className="gradient-border-card p-6 shadow-card flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2.5">
                <GitBranch className="w-5 h-5 text-[#35BDF2]" />
                <h2 className="text-base font-bold text-[#F7F9FC]">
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
              <p className="text-xs text-[#A8B5C9] max-w-2xl leading-relaxed">
                {status.zoho.activeMode === 'zoho-live'
                  ? 'Server-side Zoho OAuth 2.0 credentials are active. Outbound Creator and Commerce requests execute against your configured Zoho data center.'
                  : 'No live Zoho API credentials are set on the server. All catalog reads, RFQ submissions, and sync tests operate transparently against the local prototype datastore — no live Zoho API calls are simulated as successful.'}
              </p>
            </div>

            <button
              type="button"
              onClick={handleRunSync}
              disabled={syncing}
              className="btn-primary inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm shrink-0"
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
            <div className="p-4 rounded-lg bg-rose-500/15 border border-rose-400/35 flex items-start gap-2.5 text-xs text-rose-200">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Flow A & Flow B Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="surface-panel p-6 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-semibold text-[#35BDF2]">
                  FLOW A
                </span>
                <FieldVisibilityBadge visibility="public" />
              </div>
              <h3 className="text-base font-bold text-[#F7F9FC] flex items-center gap-2">
                Zoho Creator <ArrowRight className="w-4 h-4 text-[#A16CF2]" /> Zoho Commerce
              </h3>
              <p className="text-xs text-[#A8B5C9] leading-relaxed">
                Reads published records from the internal Zoho Creator Plant Vault, strips
                all confidential attributes via{' '}
                <code className="font-mono text-[#48C9E8]">toPublicFormulation()</code>,
                and publishes only the five approved fields to Zoho Commerce Store API v1.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <div className="p-3 rounded-lg bg-[#10182A] border border-[#35BDF2]/25">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#48C9E8] mb-2">
                    <Globe className="w-3.5 h-3.5" /> Approved Outbound Fields
                  </div>
                  <ul className="space-y-1 text-xs font-mono text-[#F7F9FC]">
                    {status.approvedPublicFields.map((f) => (
                      <li key={f}>{f}</li>
                    ))}
                  </ul>
                </div>

                <div className="p-3 rounded-lg bg-[#10182A] border border-[#DB4DDB]/25">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#F09BF0] mb-2">
                    <Lock className="w-3.5 h-3.5" /> Physically Stripped
                  </div>
                  <ul className="space-y-1 text-xs font-mono text-[#A8B5C9]">
                    {status.restrictedConfidentialFields.map((f) => (
                      <li key={f}>{f}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            <div className="surface-panel p-6 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-semibold text-[#A16CF2]">
                  FLOW B
                </span>
                <StatusBadge status="New" label="Server-Side Webhook / API" />
              </div>
              <h3 className="text-base font-bold text-[#F7F9FC] flex items-center gap-2">
                Public Storefront <ArrowRight className="w-4 h-4 text-[#35BDF2]" /> Zoho Creator
              </h3>
              <p className="text-xs text-[#A8B5C9] leading-relaxed">
                Public RFQ submissions POST to our server-side endpoint{' '}
                <code className="font-mono text-[#48C9E8]">POST /api/public/rfqs</code>,
                which validates fields, prevents duplicate requests, and writes to Zoho
                Creator API v2.1 (<code className="font-mono text-[#F7F9FC]">RFQ_Inquiries</code>)
                keyed by <code className="font-mono text-[#35BDF2]">Masked_Node_ID</code>.
              </p>

              <div className="p-3 rounded-lg bg-[#10182A] border border-[#5BAEE7]/20 space-y-1.5 text-xs">
                <div className="font-semibold text-[#F7F9FC]">
                  Required Zoho OAuth 2.0 Scopes
                </div>
                <div className="font-mono text-[11px] text-[#A8B5C9] space-y-1">
                  <div>ZohoCreator.form.CREATE</div>
                  <div>ZohoCreator.report.READ</div>
                  <div>ZohoCreator.report.UPDATE</div>
                  <div>ZohoCommerce.products.CREATE</div>
                  <div>ZohoCommerce.products.UPDATE</div>
                </div>
              </div>
            </div>
          </div>

          {/* Dry-Run / Sync Result Preview */}
          {lastSyncResult && (
            <div className="surface-panel p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-bold text-[#F7F9FC]">
                    Latest Flow A Execution Output
                  </h3>
                  <p className="text-xs text-[#A8B5C9] mt-0.5">{lastSyncResult.message}</p>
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
                  <div className="text-xs font-medium text-[#A8B5C9] mb-2">
                    Sanitized Outbound Payload Preview ({lastSyncResult.publishedCount}{' '}
                    published formulations — zero confidential fields included):
                  </div>
                  <pre className="p-4 rounded-lg bg-[#10182A] border border-[#5BAEE7]/20 text-[11px] font-mono text-[#48C9E8] overflow-x-auto max-h-72">
                    {JSON.stringify(lastSyncResult.previewPayloads, null, 2)}
                  </pre>
                </div>
              )}
            </div>
          )}

          {/* Server Environment Variable Readiness */}
          <div className="surface-panel p-6 space-y-4">
            <div>
              <h3 className="text-sm font-bold text-[#F7F9FC]">
                Server-Side Environment Variable Checklist
              </h3>
              <p className="text-xs text-[#A8B5C9] mt-0.5">
                Boolean presence check only. Secret values are never serialized to the
                browser. Configure these variables in <code className="font-mono">.env</code>{' '}
                using <code className="font-mono">.env.example</code>.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {Object.entries(status.zoho.envChecks).map(([key, isSet]) => (
                <div
                  key={key}
                  className="p-3 rounded-lg bg-[#10182A] border border-[#5BAEE7]/20 flex items-center justify-between gap-2"
                >
                  <span className="font-mono text-[11px] text-[#F7F9FC] truncate">
                    {key}
                  </span>
                  {isSet ? (
                    <span className="inline-flex items-center gap-1 text-[11px] text-emerald-300 shrink-0">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Set
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[11px] text-[#74849E] shrink-0">
                      <XCircle className="w-3.5 h-3.5" /> Missing
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Sync Log History */}
          {status.syncHistory && status.syncHistory.length > 0 && (
            <div className="surface-panel p-6 space-y-3">
              <h3 className="text-sm font-bold text-[#F7F9FC]">
                Recent Synchronization Events
              </h3>
              <div className="divide-y divide-[#5BAEE7]/15 text-xs">
                {status.syncHistory.map((entry) => (
                  <div
                    key={entry.id}
                    className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                  >
                    <div>
                      <span className="font-semibold text-[#F7F9FC]">{entry.flow}</span>
                      <span className="mx-2 text-[#5BAEE7]/40">|</span>
                      <span className="text-[#A8B5C9]">{entry.message}</span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <StatusBadge
                        status={entry.mode}
                        label={entry.syncedToZoho ? 'Zoho Live' : 'Local Dry-Run'}
                      />
                      <span className="text-[#74849E]">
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
