import { useEffect, useMemo, useState } from 'react';
import {
  Search,
  Filter,
  ShieldCheck,
  AlertCircle,
  Loader2,
  RefreshCw,
} from 'lucide-react';
import { PublicLayout } from '../components/layout/PublicLayout';
import { FormulationCard } from '../components/catalog/FormulationCard';
import { RFQModal } from '../components/rfq/RFQModal';
import { fetchPublicFormulations } from '../services/commerceService';

export function Catalog() {
  const [formulations, setFormulations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [dosageFilter, setDosageFilter] = useState('ALL');
  const [certFilter, setCertFilter] = useState('ALL');
  const [selectedFormulation, setSelectedFormulation] = useState(null);

  async function loadCatalog() {
    setLoading(true);
    setError('');
    try {
      const res = await fetchPublicFormulations();
      setFormulations(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      setError(err.message || 'Failed to load public formulations.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCatalog();
  }, []);

  const dosageOptions = useMemo(() => {
    return Array.from(new Set(formulations.map((f) => f.dosageForm))).sort();
  }, [formulations]);

  const certOptions = useMemo(() => {
    return Array.from(new Set(formulations.map((f) => f.certification))).sort();
  }, [formulations]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return formulations.filter((item) => {
      if (dosageFilter !== 'ALL' && item.dosageForm !== dosageFilter) return false;
      if (certFilter !== 'ALL' && item.certification !== certFilter) return false;
      if (!q) return true;
      return (
        item.nodeId.toLowerCase().includes(q) ||
        item.molecule.toLowerCase().includes(q) ||
        item.dosageForm.toLowerCase().includes(q) ||
        item.certification.toLowerCase().includes(q)
      );
    });
  }, [formulations, searchQuery, dosageFilter, certFilter]);

  return (
    <PublicLayout>
      <section className="border-b border-[#5BAEE7]/20 bg-[#151F34]/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#35BDF2]">
                <ShieldCheck className="w-4 h-4" strokeWidth={2} />
                Anonymized B2B Catalog
              </span>
              <h1 className="mt-2 text-3xl sm:text-4xl font-bold text-[#F7F9FC] tracking-tight">
                Public Formulation Catalog
              </h1>
              <p className="mt-2 text-sm text-[#A8B5C9] max-w-2xl leading-relaxed">
                Inspect available pharmaceutical formulations by Masked Node ID, dosage
                form, declared certification, and minimum order quantity. Submit a direct
                Request for Quotation to initiate sourcing coordination.
              </p>
            </div>

            <div className="p-3.5 rounded-lg bg-[#10182A] border border-[#5BAEE7]/25 max-w-md">
              <p className="text-xs text-[#A8B5C9] leading-relaxed">
                <span className="font-semibold text-[#48C9E8]">Prototype Dataset:</span>{' '}
                Records shown below are fictional sample formulations for demonstration
                only. No real manufacturers or commercial medicines are represented.
              </p>
            </div>
          </div>

          {/* Search & Filters */}
          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3">
            <div className="lg:col-span-6 relative">
              <Search className="w-4 h-4 text-[#74849E] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by Node ID, molecule, or dosage form..."
                className="input-field w-full pl-10 pr-4 py-2.5 text-sm"
                aria-label="Search formulations"
              />
            </div>

            <div className="lg:col-span-3 relative">
              <Filter className="w-4 h-4 text-[#74849E] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                value={dosageFilter}
                onChange={(e) => setDosageFilter(e.target.value)}
                className="input-field w-full pl-10 pr-4 py-2.5 text-sm"
                aria-label="Filter by dosage form"
              >
                <option value="ALL">All Dosage Forms</option>
                {dosageOptions.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div className="lg:col-span-3">
              <select
                value={certFilter}
                onChange={(e) => setCertFilter(e.target.value)}
                className="input-field w-full px-3.5 py-2.5 text-sm"
                aria-label="Filter by certification"
              >
                <option value="ALL">All Certifications</option>
                {certOptions.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center gap-3 text-sm text-[#A8B5C9]">
            <Loader2 className="w-6 h-6 text-[#35BDF2] animate-spin" />
            <span>Loading sanitized formulation catalog...</span>
          </div>
        ) : error ? (
          <div className="surface-panel p-8 text-center max-w-lg mx-auto space-y-4">
            <AlertCircle className="w-8 h-8 text-rose-400 mx-auto" />
            <div>
              <h2 className="text-base font-semibold text-[#F7F9FC]">
                Unable to Load Formulations
              </h2>
              <p className="mt-1 text-sm text-[#A8B5C9]">{error}</p>
            </div>
            <button
              type="button"
              onClick={loadCatalog}
              className="btn-secondary inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm"
            >
              <RefreshCw className="w-4 h-4" />
              Retry
            </button>
          </div>
        ) : filtered.length === 0 ? (
          <div className="surface-panel p-10 text-center space-y-3">
            <h2 className="text-base font-semibold text-[#F7F9FC]">
              No Matching Formulations
            </h2>
            <p className="text-sm text-[#A8B5C9]">
              Adjust your search terms or filter selections to view available masked nodes.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setDosageFilter('ALL');
                setCertFilter('ALL');
              }}
              className="btn-secondary px-4 py-2 rounded-lg text-sm"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((formulation) => (
              <FormulationCard
                key={formulation.nodeId}
                formulation={formulation}
                onRequestQuote={setSelectedFormulation}
              />
            ))}
          </div>
        )}
      </section>

      <RFQModal
        isOpen={Boolean(selectedFormulation)}
        formulation={selectedFormulation}
        onClose={() => setSelectedFormulation(null)}
      />
    </PublicLayout>
  );
}
