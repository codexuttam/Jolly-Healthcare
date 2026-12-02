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
    <article className="gradient-border-card flex flex-col justify-between p-6 shadow-card">
      <div>
        <div className="flex items-center justify-between gap-3 pb-4 border-b border-[#5BAEE7]/20">
          <div>
            <span className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-[#A8B5C9]">
              Masked Node ID
            </span>
            <span className="mt-1 inline-block font-mono text-base font-bold tracking-wide text-[#35BDF2]">
              {formulation.nodeId}
            </span>
          </div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-[#151F34] text-[#48C9E8] border border-[#35BDF2]/30">
            <ShieldCheck className="w-3.5 h-3.5" strokeWidth={2} />
            {formulation.certification}
          </span>
        </div>

        <div className="mt-5">
          <h3 className="text-xl font-bold text-[#F7F9FC] tracking-tight">
            {formulation.molecule}
          </h3>
          <p className="mt-1 text-xs text-[#A8B5C9]">
            Fictional prototype formulation record. Manufacturer identity masked.
          </p>
        </div>

        <dl className="mt-5 grid grid-cols-2 gap-3">
          <div className="p-3 rounded-lg bg-[#151F34] border border-[#5BAEE7]/20">
            <dt className="flex items-center gap-1.5 text-[11px] font-medium text-[#A8B5C9]">
              <Layers className="w-3.5 h-3.5 text-[#A16CF2]" strokeWidth={2} />
              Dosage Form
            </dt>
            <dd className="mt-1 text-sm font-semibold text-[#F7F9FC]">
              {formulation.dosageForm}
            </dd>
          </div>

          <div className="p-3 rounded-lg bg-[#151F34] border border-[#5BAEE7]/20">
            <dt className="flex items-center gap-1.5 text-[11px] font-medium text-[#A8B5C9]">
              <Package className="w-3.5 h-3.5 text-[#48C9E8]" strokeWidth={2} />
              MOQ
            </dt>
            <dd className="mt-1 text-sm font-semibold text-[#F7F9FC]">
              {formatUnits(formulation.moq)}
            </dd>
          </div>
        </dl>
      </div>

      <div className="mt-6 pt-5 border-t border-[#5BAEE7]/20 flex items-center gap-3">
        <button
          type="button"
          onClick={() => onRequestQuote(formulation)}
          className="btn-primary flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm"
        >
          <FileText className="w-4 h-4" strokeWidth={2} />
          Request Quote
        </button>

        <Link
          to={`/catalog/${encodeURIComponent(formulation.nodeId)}`}
          className="btn-secondary inline-flex items-center justify-center p-2.5 rounded-lg text-[#A8B5C9] hover:text-[#35BDF2]"
          aria-label={`View formulation details for ${formulation.nodeId}`}
          title="View Details"
        >
          <ArrowUpRight className="w-4 h-4" strokeWidth={2} />
        </Link>
      </div>
    </article>
  );
}
