import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Shield,
  Award,
  FileText,
  ArrowRight,
  Lock,
  Layers,
  Server,
  CheckCircle2,
} from 'lucide-react';
import { PublicLayout } from '../components/layout/PublicLayout';

const PLATFORM_HIGHLIGHTS = [
  {
    icon: Shield,
    accent: 'text-[#35BDF2]',
    title: 'Masked Manufacturer Identity',
    description:
      'Manufacturer identities remain confidential through unique public Node IDs.',
  },
  {
    icon: Award,
    accent: 'text-[#A16CF2]',
    title: 'Quality & Certifications',
    description:
      'Explore declared manufacturing certifications and dosage capabilities.',
  },
  {
    icon: FileText,
    accent: 'text-[#48C9E8]',
    title: 'Direct RFQ Workflow',
    description:
      'Send manufacturing requirements directly to the internal sourcing system.',
  },
];

const WORKFLOW_STEPS = [
  {
    step: '01',
    title: 'Explore',
    description: 'Browse publicly available masked formulations.',
  },
  {
    step: '02',
    title: 'Request',
    description: 'Submit your manufacturing requirements through an RFQ.',
  },
  {
    step: '03',
    title: 'Connect',
    description:
      'JollyRx receives the inquiry and coordinates with the relevant manufacturing partner.',
  },
];

export function Home() {
  const location = useLocation();

  useEffect(() => {
    if (location.hash) {
      const targetId = location.hash.replace('#', '');
      const el = document.getElementById(targetId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    }
  }, [location.hash]);

  return (
    <PublicLayout>
      {/* Hero Section */}
      <section className="relative overflow-hidden hero-tech-grid border-b border-[#5BAEE7]/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md bg-[#19263D] border border-[#35BDF2]/35 text-xs font-medium text-[#48C9E8]">
                <Lock className="w-3.5 h-3.5" strokeWidth={2} />
                Privacy-First B2B Pharmaceutical Sourcing Infrastructure
              </div>

              <h1 className="text-3xl sm:text-5xl font-extrabold text-[#F7F9FC] tracking-tight leading-[1.12]">
                Discover Trusted Pharmaceutical Manufacturing Partners.
              </h1>

              <p className="text-base sm:text-lg text-[#A8B5C9] leading-relaxed max-w-2xl">
                Connect with verified pharmaceutical manufacturing capabilities through a
                secure, privacy-first B2B sourcing network.
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-4">
                <Link
                  to="/catalog"
                  className="btn-primary inline-flex items-center gap-2 px-6 py-3 rounded-lg text-sm"
                >
                  Explore Formulations
                  <ArrowRight className="w-4 h-4" strokeWidth={2} />
                </Link>

                <a
                  href="#how-it-works"
                  className="btn-secondary inline-flex items-center gap-2 px-6 py-3 rounded-lg text-sm"
                >
                  How It Works
                </a>
              </div>
            </div>

            {/* Technical Architecture Visual Card */}
            <div className="lg:col-span-5">
              <div className="gradient-border-card p-6 shadow-elevated space-y-5">
                <div className="flex items-center justify-between border-b border-[#5BAEE7]/20 pb-4">
                  <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#A8B5C9]">
                    Masked Node Boundary
                  </span>
                  <span className="font-mono text-xs text-[#35BDF2]">
                    ZERO-LEAK PROJECTION
                  </span>
                </div>

                <div className="space-y-3">
                  <div className="p-3.5 rounded-lg bg-[#151F34] border border-[#DB4DDB]/30">
                    <div className="flex items-center justify-between text-xs">
                      <span className="inline-flex items-center gap-2 font-semibold text-[#F7F9FC]">
                        <Server className="w-4 h-4 text-[#DB4DDB]" />
                        Internal Plant Vault
                      </span>
                      <span className="text-[11px] font-mono text-[#F09BF0]">
                        PRIVATE
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs text-[#A8B5C9]">
                      Real plant names, factory addresses, and license numbers remain
                      strictly inside the authenticated internal vault.
                    </p>
                  </div>

                  <div className="flex items-center justify-center">
                    <div className="h-6 w-px bg-gradient-to-b from-[#DB4DDB]/60 via-[#A16CF2]/60 to-[#35BDF2]/60" />
                  </div>

                  <div className="p-3.5 rounded-lg bg-[#151F34] border border-[#35BDF2]/35">
                    <div className="flex items-center justify-between text-xs">
                      <span className="inline-flex items-center gap-2 font-semibold text-[#F7F9FC]">
                        <Layers className="w-4 h-4 text-[#35BDF2]" />
                        Public Formulation Catalog
                      </span>
                      <span className="text-[11px] font-mono text-[#35BDF2]">
                        MASKED NODE ID
                      </span>
                    </div>
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {['Node ID', 'Molecule', 'Dosage Form', 'Certification', 'MOQ'].map(
                        (field) => (
                          <span
                            key={field}
                            className="px-2 py-0.5 rounded bg-[#10182A] border border-[#5BAEE7]/25 text-[11px] text-[#A8B5C9]"
                          >
                            {field}
                          </span>
                        )
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Platform Highlights */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="max-w-2xl">
          <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[#35BDF2]">
            Platform Architecture
          </span>
          <h2 className="mt-2 text-2xl sm:text-3xl font-bold text-[#F7F9FC] tracking-tight">
            Built for Confidential Pharmaceutical Sourcing
          </h2>
        </div>

        <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
          {PLATFORM_HIGHLIGHTS.map(({ icon: Icon, accent, title, description }) => (
            <div
              key={title}
              className="gradient-border-card p-6 shadow-card flex flex-col justify-between"
            >
              <div>
                <div className="w-11 h-11 rounded-lg bg-[#151F34] border border-[#5BAEE7]/25 flex items-center justify-center">
                  <Icon className={`w-5 h-5 ${accent}`} strokeWidth={2} />
                </div>
                <h3 className="mt-5 text-lg font-bold text-[#F7F9FC]">{title}</h3>
                <p className="mt-2.5 text-sm text-[#A8B5C9] leading-relaxed">
                  {description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section
        id="how-it-works"
        className="bg-[#151F34] border-y border-[#5BAEE7]/20 py-20 scroll-mt-20"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[#A16CF2]">
              Sourcing Workflow
            </span>
            <h2 className="mt-2 text-2xl sm:text-3xl font-bold text-[#F7F9FC] tracking-tight">
              How It Works
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
            {WORKFLOW_STEPS.map(({ step, title, description }) => (
              <div
                key={step}
                className="surface-panel p-6 flex flex-col justify-between"
              >
                <div>
                  <span className="font-mono text-2xl font-bold bg-gradient-to-r from-[#35BDF2] to-[#A16CF2] bg-clip-text text-transparent">
                    {step}
                  </span>
                  <h3 className="mt-4 text-lg font-bold text-[#F7F9FC]">
                    {step} — {title}
                  </h3>
                  <p className="mt-2 text-sm text-[#A8B5C9] leading-relaxed">
                    {description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* About Architecture */}
      <section
        id="about-architecture"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 scroll-mt-20"
      >
        <div className="gradient-border-card p-8 sm:p-10 shadow-card">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-8 space-y-4">
              <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[#48C9E8]">
                About JollyRx
              </span>
              <h2 className="text-2xl font-bold text-[#F7F9FC] tracking-tight">
                Structured Separation Between Public Catalog and Internal Plant Vault
              </h2>
              <p className="text-sm text-[#A8B5C9] leading-relaxed">
                JollyRx replaces conventional retail e-commerce with a B2B Request for
                Quotation (RFQ) model. Buyers inspect masked formulation capabilities and
                submit batch quantity requirements directly to the internal sourcing desk,
                where each inquiry is resolved against the confidential Plant Vault via
                its unique Masked Node ID.
              </p>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-xs text-[#A8B5C9]">
                {[
                  'No retail pricing or shopping cart checkout',
                  'Only approved public fields published to catalog',
                  'Automatic Node ID binding on every RFQ',
                  'Server-side Zoho Creator & Commerce integration layer',
                ].map((item) => (
                  <li key={item} className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#35BDF2] shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-4 flex flex-col gap-3">
              <Link
                to="/catalog"
                className="btn-primary inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg text-sm"
              >
                Browse Formulation Catalog
                <ArrowRight className="w-4 h-4" strokeWidth={2} />
              </Link>
              <Link
                to="/admin"
                className="btn-secondary inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg text-sm"
              >
                <Lock className="w-4 h-4 text-[#A16CF2]" strokeWidth={2} />
                Open Internal Admin Demo
              </Link>
            </div>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
