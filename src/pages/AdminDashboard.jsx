import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  FlaskConical,
  FileText,
  Clock,
  ArrowRight,
  AlertCircle,
  Loader2,
  Shield,
  GitBranch,
} from 'lucide-react';
import { AdminLayout } from '../components/layout/AdminLayout';
import { StatusBadge } from '../components/common/StatusBadge';
import { fetchAdminOverview } from '../services/creatorService';
import { formatDateTime, formatUnits } from '../utils/formatters';

export function AdminDashboard() {
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError('');
      try {
        const res = await fetchAdminOverview();
        if (active) setOverview(res);
      } catch (err) {
        if (active) setError(err.message || 'Failed to load dashboard overview.');
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const kpis = overview
    ? [
        {
          label: 'Total Plants',
          value: overview.metrics.totalPlants,
          icon: Building2,
          note: 'Confidential vault records (Demo)',
        },
        {
          label: 'Published Formulations',
          value: overview.metrics.publishedFormulations,
          icon: FlaskConical,
          note: 'Active public catalog nodes',
        },
        {
          label: 'Total RFQs',
          value: overview.metrics.totalRfqs,
          icon: FileText,
          note: 'Includes sample demo inquiries',
        },
        {
          label: 'Pending RFQs',
          value: overview.metrics.pendingRfqs,
          icon: Clock,
          note: 'New or Under Review',
        },
      ]
    : [];

  return (
    <AdminLayout
      title="Operations Overview"
      subtitle="Internal sourcing metrics, Plant Vault summary, and recent buyer RFQ activity"
    >
      {loading ? (
        <div className="py-20 flex items-center justify-center gap-3 text-sm text-[#656D78]">
          <Loader2 className="w-5 h-5 text-[#B51226] animate-spin" />
          <span>Loading internal overview...</span>
        </div>
      ) : error ? (
        <div className="surface-panel p-6 flex items-start gap-3 text-sm text-[#A80F20]">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      ) : (
        <div className="space-y-8">
          <div className="p-4 rounded-md bg-[#FFFFFF] border border-[#DDE0E4] border-l-2 border-l-[#B51226] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="text-xs text-[#656D78]">
              <span className="font-semibold text-[#171B22]">Demo Data Notice:</span>{' '}
              The metrics, plant records, and initial RFQ entries below use fictional
              prototype data until connected to a live Zoho Creator workspace.
            </div>
            <Link
              to="/admin/integrations"
              className="text-xs font-semibold text-[#B51226] hover:text-[#A80F20] shrink-0 inline-flex items-center gap-1"
            >
              View Zoho Setup
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* KPI Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
            {kpis.map(({ label, value, icon: Icon, note }) => (
              <div
                key={label}
                className="surface-panel p-5 border-t-2 border-t-[#B51226]"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-[#656D78]">{label}</span>
                  <div className="w-9 h-9 rounded bg-[#F4F5F6] border border-[#E8EAED] flex items-center justify-center">
                    <Icon className="w-4 h-4 text-[#B51226]" strokeWidth={1.8} />
                  </div>
                </div>
                <div className="mt-4 text-3xl font-semibold text-[#171B22] tracking-tight">
                  {value}
                </div>
                <div className="mt-1.5 text-[11px] text-[#656D78]">{note}</div>
              </div>
            ))}
          </div>

          {/* Recent RFQs Table */}
          <div className="surface-panel overflow-hidden">
            <div className="px-6 py-4 border-b border-[#E8EAED] flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold text-[#171B22]">
                  Recent RFQ Inquiries
                </h2>
                <p className="text-xs text-[#656D78] mt-0.5">
                  Incoming quotation requests automatically mapped to internal Plant Vault
                  records via Masked Node ID.
                </p>
              </div>
              <Link
                to="/admin/rfqs"
                className="btn-secondary inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs"
              >
                Manage All RFQs
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#F4F5F6] border-b border-[#E8EAED] text-[11px] font-semibold uppercase tracking-wider text-[#656D78]">
                    <th className="py-3 px-5">RFQ ID</th>
                    <th className="py-3 px-5">Buyer</th>
                    <th className="py-3 px-5">Node ID</th>
                    <th className="py-3 px-5">Mapped Internal Plant</th>
                    <th className="py-3 px-5">Target Qty</th>
                    <th className="py-3 px-5">Submitted</th>
                    <th className="py-3 px-5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E8EAED] text-sm">
                  {overview.recentRfqs.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-10 text-center text-xs text-[#656D78]">
                        No RFQ inquiries recorded yet.
                      </td>
                    </tr>
                  ) : (
                    overview.recentRfqs.map((rfq) => (
                      <tr
                        key={rfq.rfqId}
                        className="hover:bg-[#F4F5F6] transition-colors"
                      >
                        <td className="py-3.5 px-5 font-mono text-xs font-semibold text-[#B51226] whitespace-nowrap">
                          {rfq.rfqId}
                        </td>
                        <td className="py-3.5 px-5">
                          <div className="font-medium text-[#171B22] text-xs">
                            {rfq.buyerName}
                          </div>
                          <div className="text-[11px] text-[#656D78]">
                            {rfq.buyerEmail}
                          </div>
                        </td>
                        <td className="py-3.5 px-5 font-mono text-xs font-bold text-[#171B22] whitespace-nowrap">
                          {rfq.nodeId}
                        </td>
                        <td className="py-3.5 px-5 text-xs text-[#171B22]">
                          {rfq.mappedPlant ? (
                            <div>
                              <div className="font-medium">
                                {rfq.mappedPlant.realPlantName}
                              </div>
                              <div className="text-[11px] text-[#656D78]">
                                {rfq.mappedPlant.molecule} ({rfq.mappedPlant.dosageForm})
                              </div>
                            </div>
                          ) : (
                            <span className="text-[#656D78]">Unmapped</span>
                          )}
                        </td>
                        <td className="py-3.5 px-5 text-xs text-[#171B22] whitespace-nowrap">
                          {formatUnits(rfq.targetQuantity)}
                        </td>
                        <td className="py-3.5 px-5 text-xs text-[#656D78] whitespace-nowrap">
                          {formatDateTime(rfq.submittedAt)}
                        </td>
                        <td className="py-3.5 px-5 whitespace-nowrap">
                          <StatusBadge status={rfq.status} />
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Quick Links */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <Link
              to="/admin/plants"
              className="surface-panel p-5 hover:border-[#B51226]/40 transition-colors flex items-start justify-between gap-4"
            >
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded bg-[#F4F5F6] border border-[#E8EAED] flex items-center justify-center shrink-0">
                  <Shield className="w-5 h-5 text-[#B51226]" strokeWidth={1.8} />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-[#171B22]">
                    Open Confidential Plant Vault
                  </h3>
                  <p className="mt-1 text-xs text-[#656D78]">
                    Inspect private factory names, addresses, license numbers, and public
                    Node ID mappings.
                  </p>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-[#656D78] shrink-0 mt-1" />
            </Link>

            <Link
              to="/admin/integrations"
              className="surface-panel p-5 hover:border-[#B51226]/40 transition-colors flex items-start justify-between gap-4"
            >
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded bg-[#F4F5F6] border border-[#E8EAED] flex items-center justify-center shrink-0">
                  <GitBranch className="w-5 h-5 text-[#B51226]" strokeWidth={1.8} />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-[#171B22]">
                    Zoho Creator &amp; Commerce Integration Status
                  </h3>
                  <p className="mt-1 text-xs text-[#656D78]">
                    Inspect Flow A / Flow B field sanitization, OAuth readiness, and run a
                    catalog sync dry-run.
                  </p>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-[#656D78] shrink-0 mt-1" />
            </Link>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
