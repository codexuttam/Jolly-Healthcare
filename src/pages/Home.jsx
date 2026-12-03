import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Shield,
  Award,
  FileText,
  ArrowRight,
  Lock,
  Globe,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import { PublicLayout } from '../components/layout/PublicLayout';
import { MetallicFlag } from '../components/waves/MetallicFlag';
import { SectionMetallicWaves } from '../components/waves/SectionMetallicWaves';
import { FormulationCard } from '../components/catalog/FormulationCard';
import { RFQModal } from '../components/rfq/RFQModal';
import { fetchPublicFormulations } from '../services/commerceService';

const HERO_CAPABILITIES = [
  {
    code: '01',
    icon: Shield,
    title: 'Masked Identity',
    description: 'Confidential manufacturers indexed strictly by unique public Node IDs.',
  },
  {
    code: '02',
    icon: Award,
    title: 'Quality & Compliance',
    description: 'Declared regulatory certifications and verified dosage capabilities.',
  },
  {
    code: '03',
    icon: FileText,
    title: 'Direct RFQ',
    description: 'Submit batch requirements directly to the internal sourcing desk.',
  },
];

const WORKFLOW_STEPS = [
  {
    step: '01',
    title: 'Explore',
    description:
      'Discover available masked pharmaceutical manufacturing capabilities.',
  },
  {
    step: '02',
    title: 'Request',
    description:
      'Submit your target quantity and buyer details through an RFQ.',
  },
  {
    step: '03',
    title: 'Connect',
    description:
      'The JollyRx team receives the inquiry and coordinates with the relevant manufacturing partner.',
  },
];

const PRIVATE_VAULT_FIELDS = [
  'Real Plant Name',
  'Factory Address',
  'License Number',
];

const PUBLIC_CATALOG_FIELDS = [
  'Masked Node ID',
  'Molecule',
  'Dosage Form',
  'Certification',
  'MOQ',
];

export function Home() {
  const location = useLocation();
  const [formulations, setFormulations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedFormulation, setSelectedFormulation] = useState(null);

  useEffect(() => {
    if (location.hash) {
      const targetId = location.hash.replace('#', '');
      const el = document.getElementById(targetId);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
  }, [location.hash]);

  async function loadFormulations() {
    setLoading(true);
    setError('');
    try {
      const res = await fetchPublicFormulations();
      setFormulations(Array.isArray(res.data) ? res.data.slice(0, 3) : []);
    } catch (err) {
      setError(err.message || 'Unable to load available formulations.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadFormulations();
  }, []);

  return (
    <PublicLayout>
      {/* EDITORIAL ASYMMETRIC HERO WITH SIGNATURE ANIMATED METALLIC FLAG */}
      <section className="relative overflow-hidden bg-[#FFFFFF] border-b border-[#DDE0E4]">
        <MetallicFlag variant="hero" />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-16 lg:pt-28 lg:pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2.5 text-[11px] font-medium uppercase tracking-[0.2em] text-[#656D78]">
                <span className="w-6 h-px bg-[#A80F20]" aria-hidden="true" />
                <span>PRECISION IN PHARMACEUTICAL SOURCING</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-[54px] font-medium text-[#171B22] tracking-[-0.025em] leading-[1.14]">
                A smarter network for{' '}
                <span className="text-[#A80F20] font-semibold">
                  pharmaceutical manufacturing.
                </span>
              </h1>

              <p className="text-base sm:text-lg text-[#656D78] leading-[1.7] max-w-xl">
                Connect with manufacturing capabilities through a secure, privacy-first
                B2B pharmaceutical sourcing network.
              </p>

              <div className="pt-3 flex flex-wrap items-center gap-3.5">
                <Link
                  to="/catalog"
                  className="btn-primary inline-flex items-center gap-2 px-6 py-3 rounded text-sm"
                >
                  Explore Formulations
                  <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
                </Link>

                <a
                  href="#privacy-architecture"
                  className="btn-secondary inline-flex items-center gap-2 px-6 py-3 rounded text-sm"
                >
                  Discover Our Architecture
                </a>
              </div>
            </div>

            {/* Right column intentionally open to frame the brushed chrome SVG ribbons */}
            <div className="hidden lg:block lg:col-span-5 min-h-[260px]" aria-hidden="true" />
          </div>

          {/* Three Concise Capability Indicators */}
          <div className="mt-16 pt-10 border-t border-[#E8EAED] grid grid-cols-1 md:grid-cols-3 gap-6">
            {HERO_CAPABILITIES.map(({ code, icon: Icon, title, description }) => (
              <div
                key={code}
                className="bg-[#FFFFFF]/90 backdrop-blur-[2px] border border-[#DDE0E4] rounded p-5 flex items-start gap-4 transition-colors duration-200 hover:border-[#C8CDD3]"
              >
                <div className="w-9 h-9 rounded bg-[#F4F5F6] border border-[#E8EAED] flex items-center justify-center shrink-0">
                  <Icon className="w-4 h-4 text-[#A80F20]" strokeWidth={1.5} />
                </div>
                <div>
                  <div className="text-xs font-semibold text-[#171B22] tracking-wide">
                    <span className="font-mono text-[#A80F20] mr-1.5">{code} —</span>
                    {title}
                  </div>
                  <p className="mt-1.5 text-xs text-[#656D78] leading-relaxed">
                    {description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* AVAILABLE FORMULATIONS */}
      <section className="relative overflow-hidden bg-[#F4F5F6] py-20 border-b border-[#DDE0E4]">
        <SectionMetallicWaves />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-[#DDE0E4]">
            <div>
              <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#A80F20]">
                Anonymized Catalog
              </span>
              <h2 className="mt-1.5 text-2xl sm:text-3xl font-medium text-[#171B22] tracking-tight">
                Available Formulations
              </h2>
            </div>

            <Link
              to="/catalog"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#A80F20] hover:text-[#B51226] transition-colors"
            >
              View All Formulations
              <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
            </Link>
          </div>

          <div className="mt-10">
            {loading ? (
              <div className="py-16 flex items-center justify-center gap-3 text-sm text-[#656D78]">
                <Loader2 className="w-5 h-5 text-[#A80F20] animate-spin" />
                <span>Loading available formulations...</span>
              </div>
            ) : error ? (
              <div className="surface-panel p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-sm text-[#A80F20]">
                <div className="flex items-center gap-3">
                  <AlertCircle className="w-5 h-5 shrink-0" />
                  <span>{error}</span>
                </div>
                <button
                  type="button"
                  onClick={loadFormulations}
                  className="btn-secondary px-4 py-2 rounded text-xs shrink-0"
                >
                  Retry
                </button>
              </div>
            ) : formulations.length === 0 ? (
              <div className="surface-panel p-8 text-center text-sm text-[#656D78]">
                No published formulations are currently available.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {formulations.map((item) => (
                  <FormulationCard
                    key={item.nodeId}
                    formulation={item}
                    onRequestQuote={setSelectedFormulation}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section
        id="how-it-works"
        className="bg-[#FFFFFF] py-20 border-b border-[#DDE0E4] scroll-mt-20"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#A80F20]">
              Sourcing Process
            </span>
            <h2 className="mt-1.5 text-2xl sm:text-3xl font-medium text-[#171B22] tracking-tight">
              How It Works
            </h2>
          </div>

          <div className="mt-12 relative">
            <div
              className="hidden md:block absolute top-5 left-0 right-0 h-px bg-[#DDE0E4]"
              aria-hidden="true"
            />

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {WORKFLOW_STEPS.map(({ step, title, description }) => (
                <div key={step} className="relative space-y-4">
                  <div className="inline-flex items-center gap-3 bg-[#FFFFFF] pr-4">
                    <span className="w-10 h-10 rounded bg-[#FFFFFF] border border-[#A80F20] text-[#A80F20] font-mono text-xs font-semibold flex items-center justify-center">
                      {step}
                    </span>
                    <span className="text-base font-medium text-[#171B22]">
                      {step} — {title}
                    </span>
                  </div>
                  <p className="text-sm text-[#656D78] leading-relaxed">
                    {description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* PRIVACY ARCHITECTURE */}
      <section
        id="privacy-architecture"
        className="relative overflow-hidden bg-[#F4F5F6] py-20 scroll-mt-20"
      >
        <MetallicFlag variant="secondary" />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#A80F20]">
              Masked Manufacturer Architecture
            </span>
            <h2 className="mt-1.5 text-2xl sm:text-3xl font-medium text-[#171B22] tracking-tight">
              Confidential by Design.
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#656D78] leading-relaxed">
              JollyRx separates confidential manufacturer information from publicly
              visible formulation capabilities through unique anonymized Node IDs.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 lg:grid-cols-11 gap-6 items-center">
            <div className="lg:col-span-5 surface-panel p-6 sm:p-8 border-t-2 border-t-[#171B22]">
              <div className="flex items-center justify-between gap-2 pb-4 border-b border-[#E8EAED]">
                <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#171B22]">
                  <Lock className="w-4 h-4 text-[#A80F20]" strokeWidth={1.6} />
                  Private Internal Vault
                </span>
                <span className="text-[11px] font-medium text-[#A80F20] bg-[#F8E9EB] px-2 py-0.5 rounded">
                  Restricted
                </span>
              </div>
              <ul className="mt-5 space-y-2.5">
                {PRIVATE_VAULT_FIELDS.map((field) => (
                  <li
                    key={field}
                    className="flex items-center justify-between px-3.5 py-2.5 rounded bg-[#F4F5F6] border border-[#E8EAED] text-sm font-medium text-[#252A32]"
                  >
                    <span>{field}</span>
                    <Lock className="w-3.5 h-3.5 text-[#9299A3]" strokeWidth={1.6} />
                  </li>
                ))}
              </ul>
            </div>

            <div
              className="lg:col-span-1 flex lg:flex-col items-center justify-center py-2"
              aria-hidden="true"
            >
              <div className="w-12 lg:w-px h-px lg:h-10 bg-[#C8CDD3]" />
              <div className="w-9 h-9 rounded-full bg-[#FFFFFF] border border-[#A80F20]/45 flex items-center justify-center shadow-panel">
                <ArrowRight className="w-4 h-4 text-[#A80F20] rotate-90 lg:rotate-0" strokeWidth={1.75} />
              </div>
              <div className="w-12 lg:w-px h-px lg:h-10 bg-[#C8CDD3]" />
            </div>

            <div className="lg:col-span-5 surface-panel p-6 sm:p-8 border-t-2 border-t-[#A80F20]">
              <div className="flex items-center justify-between gap-2 pb-4 border-b border-[#E8EAED]">
                <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#171B22]">
                  <Globe className="w-4 h-4 text-[#A80F20]" strokeWidth={1.6} />
                  Public Catalog
                </span>
                <span className="text-[11px] font-medium text-[#252A32] bg-[#E8EAED] px-2 py-0.5 rounded">
                  Sanitized Only
                </span>
              </div>
              <ul className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {PUBLIC_CATALOG_FIELDS.map((field) => (
                  <li
                    key={field}
                    className="px-3.5 py-2.5 rounded bg-[#F4F5F6] border border-[#E8EAED] text-sm font-medium text-[#252A32]"
                  >
                    {field}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <RFQModal
        isOpen={Boolean(selectedFormulation)}
        formulation={selectedFormulation}
        onClose={() => setSelectedFormulation(null)}
      />
    </PublicLayout>
  );
}
