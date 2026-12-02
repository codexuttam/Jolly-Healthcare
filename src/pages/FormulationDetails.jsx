import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ShieldCheck,
  Lock,
  Layers,
  Package,
  FileText,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import { PublicLayout } from '../components/layout/PublicLayout';
import { RFQModal } from '../components/rfq/RFQModal';
import { fetchPublicFormulationByNodeId } from '../services/commerceService';
import { formatUnits } from '../utils/formatters';

export function FormulationDetails() {
  const { nodeId } = useParams();
  const [formulation, setFormulation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [rfqOpen, setRfqOpen] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError('');
      try {
        const res = await fetchPublicFormulationByNodeId(nodeId);
        if (active) setFormulation(res.data);
      } catch (err) {
        if (active) setError(err.message || 'Formulation not found.');
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [nodeId]);

  return (
    <PublicLayout>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <Link
          to="/catalog"
          className="inline-flex items-center gap-2 text-sm font-medium text-[#656D78] hover:text-[#B51226] transition-colors mb-8"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Formulation Catalog
        </Link>

        {loading ? (
          <div className="py-20 flex items-center justify-center gap-3 text-sm text-[#656D78]">
            <Loader2 className="w-5 h-5 text-[#B51226] animate-spin" />
            <span>Loading formulation specifications...</span>
          </div>
        ) : error || !formulation ? (
          <div className="surface-panel p-8 text-center max-w-lg mx-auto space-y-4">
            <AlertCircle className="w-8 h-8 text-[#B51226] mx-auto" />
            <h1 className="text-lg font-semibold text-[#171B22]">
              Formulation Unavailable
            </h1>
            <p className="text-sm text-[#656D78]">
              {error || 'The requested Masked Node ID could not be located.'}
            </p>
            <Link
              to="/catalog"
              className="btn-secondary inline-flex items-center gap-2 px-4 py-2 rounded-md text-sm"
            >
              Return to Catalog
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-8 surface-panel p-6 sm:p-8 border-t-2 border-t-[#B51226] space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-4 pb-6 border-b border-[#E8EAED]">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#656D78]">
                    Masked Manufacturing Node
                  </span>
                  <div className="mt-1 font-mono text-lg font-bold text-[#B51226]">
                    {formulation.nodeId}
                  </div>
                  <h1 className="mt-3 text-3xl font-semibold text-[#171B22] tracking-tight">
                    {formulation.molecule}
                  </h1>
                </div>

                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold bg-[#F4F5F6] text-[#171B22] border border-[#DDE0E4]">
                  <ShieldCheck className="w-4 h-4 text-[#B51226]" strokeWidth={2} />
                  {formulation.certification}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 rounded-md bg-[#F4F5F6] border border-[#E8EAED]">
                  <div className="flex items-center gap-1.5 text-xs text-[#656D78]">
                    <Layers className="w-4 h-4 text-[#B51226]" />
                    Dosage Form
                  </div>
                  <div className="mt-2 text-base font-semibold text-[#171B22]">
                    {formulation.dosageForm}
                  </div>
                </div>

                <div className="p-4 rounded-md bg-[#F4F5F6] border border-[#E8EAED]">
                  <div className="flex items-center gap-1.5 text-xs text-[#656D78]">
                    <ShieldCheck className="w-4 h-4 text-[#B51226]" />
                    Declared Certification
                  </div>
                  <div className="mt-2 text-base font-semibold text-[#171B22]">
                    {formulation.certification}
                  </div>
                </div>

                <div className="p-4 rounded-md bg-[#F4F5F6] border border-[#E8EAED]">
                  <div className="flex items-center gap-1.5 text-xs text-[#656D78]">
                    <Package className="w-4 h-4 text-[#B51226]" />
                    Minimum Order Quantity
                  </div>
                  <div className="mt-2 text-base font-semibold text-[#171B22]">
                    {formatUnits(formulation.moq)}
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-md bg-[#F4F5F6] border border-[#DDE0E4] space-y-1.5">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#171B22]">
                  <Lock className="w-4 h-4 text-[#B51226]" />
                  Confidentiality &amp; Masked Architecture Notice
                </div>
                <p className="text-xs text-[#656D78] leading-relaxed">
                  Only approved public formulation parameters are exposed on this page.
                  Plant name, physical facility address, and manufacturing license
                  identifiers are stored exclusively in the internal Plant Vault and
                  coordinated by JollyRx after RFQ review.
                </p>
              </div>
            </div>

            <aside className="lg:col-span-4 space-y-4">
              <div className="surface-panel p-6 space-y-4">
                <h2 className="text-base font-semibold text-[#171B22]">
                  Initiate Manufacturing RFQ
                </h2>
                <p className="text-xs text-[#656D78] leading-relaxed">
                  Submit your target batch quantity and buyer details. Your inquiry will
                  be automatically bound to{' '}
                  <span className="font-mono font-semibold text-[#B51226]">
                    {formulation.nodeId}
                  </span>
                  .
                </p>
                <button
                  type="button"
                  onClick={() => setRfqOpen(true)}
                  className="btn-primary w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-md text-sm"
                >
                  <FileText className="w-4 h-4" strokeWidth={2} />
                  Request Quote
                </button>
              </div>

              <div className="surface-panel p-5 text-xs text-[#656D78] leading-relaxed">
                <span className="font-semibold text-[#171B22]">Prototype Record:</span>{' '}
                This formulation is fictional sample data for B2B workflow demonstration
                and does not represent a commercial pharmaceutical product.
              </div>
            </aside>
          </div>
        )}
      </div>

      <RFQModal
        isOpen={rfqOpen}
        formulation={formulation}
        onClose={() => setRfqOpen(false)}
      />
    </PublicLayout>
  );
}
