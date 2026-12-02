import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  Layers,
  Package,
  ArrowUpRight,
  FileText,
} from 'lucide-react';
import { formatUnits } from '../../utils/formatters';

export function FormulationCard({ formulation, onRequestQuote }) {
  return (
    <article className="formulation-card flex flex-col justify-between p-6">
      <div>
        <div className="flex items-center justify-between gap-3 pb-4 border-b border-[#E8EAED]">
          <span className="inline-flex items-center px-2 py-0.5 rounded bg-[#F8E9EB] font-mono text-xs font-semibold tracking-wide text-[#A80F20]">
            {formulation.nodeId}
          </span>
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#252A32]">
            <ShieldCheck className="w-3.5 h-3.5 text-[#A80F20]" strokeWidth={1.6} />
            {formulation.certification}
          </span>
        </div>

        <div className="mt-5">
          <h3 className="text-xl font-semibold text-[#171B22] tracking-tight">
            {formulation.molecule}
          </h3>
          <p className="mt-1 text-xs text-[#656D78]">
            Masked CDMO capability — fictional demonstration record.
          </p>
        </div>

        <dl className="mt-5 divide-y divide-[#E8EAED] border-y border-[#E8EAED] text-xs">
          <div className="py-3 flex items-center justify-between">
            <dt className="inline-flex items-center gap-2 text-[#656D78]">
              <Layers className="w-3.5 h-3.5 text-[#9299A3]" strokeWidth={1.6} />
              Dosage Form
            </dt>
            <dd className="font-medium text-[#171B22]">{formulation.dosageForm}</dd>
          </div>

          <div className="py-3 flex items-center justify-between">
            <dt className="inline-flex items-center gap-2 text-[#656D78]">
              <ShieldCheck className="w-3.5 h-3.5 text-[#9299A3]" strokeWidth={1.6} />
              Certification
            </dt>
            <dd className="font-medium text-[#171B22]">{formulation.certification}</dd>
          </div>

          <div className="py-3 flex items-center justify-between">
            <dt className="inline-flex items-center gap-2 text-[#656D78]">
              <Package className="w-3.5 h-3.5 text-[#9299A3]" strokeWidth={1.6} />
              MOQ
            </dt>
            <dd className="font-medium text-[#171B22]">
              {formatUnits(formulation.moq)}
            </dd>
          </div>
        </dl>
      </div>

      <div className="mt-6 flex items-center gap-2.5">
        <button
          type="button"
          onClick={() => onRequestQuote(formulation)}
          className="btn-primary flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded text-sm"
        >
          <FileText className="w-4 h-4" strokeWidth={1.75} />
          Request Quote
        </button>

        <Link
          to={`/catalog/${encodeURIComponent(formulation.nodeId)}`}
          className="btn-secondary inline-flex items-center justify-center p-2.5 rounded text-[#656D78] hover:text-[#A80F20]"
          aria-label={`View formulation details for ${formulation.nodeId}`}
          title="View Specifications"
        >
          <ArrowUpRight className="w-4 h-4" strokeWidth={1.75} />
        </Link>
      </div>
    </article>
  );
}
