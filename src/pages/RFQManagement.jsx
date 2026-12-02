import { useEffect, useMemo, useState } from 'react';
import {
  Search,
  Eye,
  X,
  Lock,
  AlertCircle,
  Loader2,
  RefreshCw,
} from 'lucide-react';
import { AdminLayout } from '../components/layout/AdminLayout';
import { FieldVisibilityBadge, StatusBadge } from '../components/common/StatusBadge';
import { fetchAdminRFQs, updateAdminRFQStatus } from '../services/rfqService';
import { formatDateTime, formatUnits } from '../utils/formatters';

const STATUS_OPTIONS = ['New', 'Under Review', 'Contacted', 'Closed'];

export function RFQManagement() {
  const [rfqs, setRfqs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [selectedRfq, setSelectedRfq] = useState(null);
  const [updatingId, setUpdatingId] = useState('');

  async function loadRfqs() {
    setLoading(true);
    setError('');
    try {
      const res = await fetchAdminRFQs();
      setRfqs(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      setError(err.message || 'Failed to load RFQ inquiries.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadRfqs();
  }, []);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return rfqs.filter((item) => {
      if (statusFilter !== 'ALL' && item.status !== statusFilter) return false;
      if (!q) return true;
      return (
        item.rfqId.toLowerCase().includes(q) ||
        item.buyerName.toLowerCase().includes(q) ||
        item.buyerEmail.toLowerCase().includes(q) ||
        item.nodeId.toLowerCase().includes(q) ||
        (item.mappedPlant?.realPlantName || '').toLowerCase().includes(q)
      );
    });
  }, [rfqs, searchQuery, statusFilter]);

  async function handleStatusChange(rfqId, nextStatus) {
    setUpdatingId(rfqId);
    setError('');
    try {
      const res = await updateAdminRFQStatus(rfqId, nextStatus);
      setRfqs((prev) => prev.map((r) => (r.rfqId === rfqId ? res.data : r)));
      if (selectedRfq && selectedRfq.rfqId === rfqId) {
        setSelectedRfq(res.data);
      }
    } catch (err) {
      setError(err.message || 'Failed to update RFQ status.');
    } finally {
      setUpdatingId('');
    }
  }

  return (
    <AdminLayout
      title="RFQ Management"
      subtitle="Review incoming quotation requests and resolve Masked Node IDs to internal Plant Vault partners"
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          <div className="sm:col-span-7 relative">
            <Search className="w-4 h-4 text-[#656D78] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by RFQ ID, buyer name, email, Node ID, or mapped plant..."
              className="input-field w-full pl-10 pr-4 py-2.5 text-sm"
            />
          </div>

          <div className="sm:col-span-3">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="input-field w-full px-3.5 py-2.5 text-sm"
              aria-label="Filter RFQs by status"
            >
              <option value="ALL">All Statuses</option>
              {STATUS_OPTIONS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-2">
            <button
              type="button"
              onClick={loadRfqs}
              className="btn-secondary w-full h-full py-2.5 px-3 rounded-md text-xs inline-flex items-center justify-center gap-1.5"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Refresh
            </button>
          </div>
        </div>

        {error && (
          <div className="p-4 rounded-md bg-[#B51226]/8 border border-[#B51226]/30 flex items-start gap-2.5 text-xs text-[#A80F20]">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {loading ? (
          <div className="py-20 flex items-center justify-center gap-3 text-sm text-[#656D78]">
            <Loader2 className="w-5 h-5 text-[#B51226] animate-spin" />
            <span>Loading RFQ inquiries...</span>
          </div>
        ) : (
          <div className="surface-panel overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[920px]">
                <thead>
                  <tr className="bg-[#F4F5F6] border-b border-[#E8EAED] text-[11px] font-semibold uppercase tracking-wider text-[#656D78]">
                    <th className="py-3.5 px-4">RFQ ID</th>
                    <th className="py-3.5 px-4">Buyer Name</th>
                    <th className="py-3.5 px-4">Buyer Email</th>
                    <th className="py-3.5 px-4">Node ID</th>
                    <th className="py-3.5 px-4">Target Quantity</th>
                    <th className="py-3.5 px-4">Submission Date</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4 text-right">Inspect</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E8EAED] text-xs">
                  {filtered.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="py-10 text-center text-[#656D78]">
                        No RFQ inquiries match your current filter.
                      </td>
                    </tr>
                  ) : (
                    filtered.map((rfq) => (
                      <tr
                        key={rfq.rfqId}
                        className="hover:bg-[#F4F5F6] transition-colors"
                      >
                        <td className="py-3.5 px-4 font-mono font-semibold text-[#B51226] whitespace-nowrap">
                          {rfq.rfqId}
                        </td>
                        <td className="py-3.5 px-4 font-medium text-[#171B22]">
                          {rfq.buyerName}
                        </td>
                        <td className="py-3.5 px-4 text-[#656D78]">{rfq.buyerEmail}</td>
                        <td className="py-3.5 px-4 font-mono font-bold text-[#171B22] whitespace-nowrap">
                          {rfq.nodeId}
                        </td>
                        <td className="py-3.5 px-4 text-[#171B22] whitespace-nowrap">
                          {formatUnits(rfq.targetQuantity)}
                        </td>
                        <td className="py-3.5 px-4 text-[#656D78] whitespace-nowrap">
                          {formatDateTime(rfq.submittedAt)}
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <select
                            value={rfq.status}
                            disabled={updatingId === rfq.rfqId}
                            onChange={(e) => handleStatusChange(rfq.rfqId, e.target.value)}
                            className="bg-[#FFFFFF] border border-[#DDE0E4] rounded px-2.5 py-1 text-xs text-[#171B22] focus:outline-none focus:border-[#B51226]"
                            aria-label={`Change status for ${rfq.rfqId}`}
                          >
                            {STATUS_OPTIONS.map((opt) => (
                              <option key={opt} value={opt}>
                                {opt}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="py-3.5 px-4 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => setSelectedRfq(rfq)}
                            className="btn-secondary inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded text-xs"
                          >
                            <Eye className="w-3.5 h-3.5 text-[#B51226]" />
                            Inspect
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* RFQ Inspection Drawer */}
      {selectedRfq && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-[#171B22]/45 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-lg bg-[#FFFFFF] border-l border-[#DDE0E4] h-full flex flex-col shadow-modal">
            <div className="px-6 py-5 border-b border-[#E8EAED] bg-[#F4F5F6] flex items-start justify-between gap-4">
              <div>
                <span className="font-mono text-xs font-bold text-[#B51226]">
                  {selectedRfq.rfqId}
                </span>
                <h2 className="mt-1 text-lg font-semibold text-[#171B22]">
                  RFQ Inquiry Inspection
                </h2>
                <div className="mt-2">
                  <StatusBadge status={selectedRfq.status} />
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedRfq(null)}
                className="p-1.5 rounded-md text-[#656D78] hover:text-[#171B22] hover:bg-[#E8EAED]/60"
                aria-label="Close RFQ details"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              <section className="p-4 rounded-md bg-[#F4F5F6] border border-[#E8EAED] space-y-3">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#171B22]">
                  Buyer Submission
                </h3>
                <dl className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <dt className="text-[#656D78]">Buyer Name</dt>
                    <dd className="mt-0.5 font-semibold text-[#171B22]">
                      {selectedRfq.buyerName}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#656D78]">Buyer Email</dt>
                    <dd className="mt-0.5 text-[#171B22] break-all">
                      {selectedRfq.buyerEmail}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#656D78]">Target Quantity</dt>
                    <dd className="mt-0.5 font-semibold text-[#171B22]">
                      {formatUnits(selectedRfq.targetQuantity)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#656D78]">Submitted At</dt>
                    <dd className="mt-0.5 text-[#656D78]">
                      {formatDateTime(selectedRfq.submittedAt)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#656D78]">Masked Node ID</dt>
                    <dd className="mt-0.5 font-mono font-bold text-[#B51226]">
                      {selectedRfq.nodeId}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#656D78]">Data Source</dt>
                    <dd className="mt-0.5 text-[#171B22] font-medium">
                      {selectedRfq.source === 'zoho-live'
                        ? 'Zoho Creator (Live)'
                        : 'Local Prototype Store'}
                    </dd>
                  </div>
                </dl>
              </section>

              <section className="p-4 rounded-md bg-[#FFFFFF] border border-[#DDE0E4] border-l-2 border-l-[#B51226] space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#171B22]">
                    <Lock className="w-3.5 h-3.5 text-[#B51226]" />
                    Resolved Internal Plant Mapping
                  </h3>
                  <FieldVisibilityBadge visibility="confidential" />
                </div>

                {selectedRfq.mappedPlant ? (
                  <dl className="space-y-2.5 text-xs">
                    <div>
                      <dt className="text-[#656D78]">Real Plant Name</dt>
                      <dd className="mt-0.5 text-sm font-semibold text-[#171B22]">
                        {selectedRfq.mappedPlant.realPlantName}
                      </dd>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <dt className="text-[#656D78]">License Number</dt>
                        <dd className="mt-0.5 font-mono text-[#171B22]">
                          {selectedRfq.mappedPlant.licenseNumber}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[#656D78]">Molecule &amp; Form</dt>
                        <dd className="mt-0.5 text-[#171B22]">
                          {selectedRfq.mappedPlant.molecule} (
                          {selectedRfq.mappedPlant.dosageForm})
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[#656D78]">Certification</dt>
                        <dd className="mt-0.5 text-[#171B22]">
                          {selectedRfq.mappedPlant.certification}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[#656D78]">Plant MOQ</dt>
                        <dd className="mt-0.5 text-[#171B22]">
                          {formatUnits(selectedRfq.mappedPlant.moq)}
                        </dd>
                      </div>
                    </div>
                  </dl>
                ) : (
                  <p className="text-xs text-[#656D78]">
                    No active Plant Vault record matched Node ID {selectedRfq.nodeId}.
                  </p>
                )}
              </section>

              <section className="space-y-2.5">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#656D78]">
                  Update Workflow Status
                </h3>
                <div className="grid grid-cols-2 gap-2">
                  {STATUS_OPTIONS.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      disabled={updatingId === selectedRfq.rfqId}
                      onClick={() => handleStatusChange(selectedRfq.rfqId, opt)}
                      className={`py-2 px-3 rounded-md text-xs font-semibold border transition-colors ${
                        selectedRfq.status === opt
                          ? 'bg-[#B51226]/10 border-[#B51226] text-[#A80F20]'
                          : 'bg-[#FFFFFF] border-[#DDE0E4] text-[#656D78] hover:text-[#171B22] hover:bg-[#F4F5F6]'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </section>
            </div>

            <div className="px-6 py-4 border-t border-[#E8EAED] flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedRfq(null)}
                className="btn-secondary px-4 py-2 rounded-md text-sm"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
