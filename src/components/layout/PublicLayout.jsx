import { useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, ArrowRight, ShieldCheck, Lock } from 'lucide-react';
import { BrandWordmark } from '../common/BrandWordmark';

export function PublicLayout({ children }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  function handleSectionNav(sectionId) {
    setMobileOpen(false);
    if (location.pathname === '/') {
      const el = document.getElementById(sectionId);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    } else {
      navigate(`/#${sectionId}`);
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#10182A] text-[#F7F9FC]">
      <header className="sticky top-0 z-40 bg-[#10182A]/90 backdrop-blur-md border-b border-[#5BAEE7]/25">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-6">
          <BrandWordmark to="/" />

          <nav className="hidden md:flex items-center gap-8 text-sm font-medium">
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                isActive
                  ? 'text-[#35BDF2]'
                  : 'text-[#A8B5C9] hover:text-[#F7F9FC] transition-colors'
              }
            >
              Home
            </NavLink>
            <NavLink
              to="/catalog"
              className={({ isActive }) =>
                isActive
                  ? 'text-[#35BDF2]'
                  : 'text-[#A8B5C9] hover:text-[#F7F9FC] transition-colors'
              }
            >
              Formulations
            </NavLink>
            <button
              type="button"
              onClick={() => handleSectionNav('how-it-works')}
              className="text-[#A8B5C9] hover:text-[#F7F9FC] transition-colors"
            >
              How It Works
            </button>
            <button
              type="button"
              onClick={() => handleSectionNav('about-architecture')}
              className="text-[#A8B5C9] hover:text-[#F7F9FC] transition-colors"
            >
              About
            </button>
          </nav>

          <div className="hidden md:flex items-center gap-3">
            <Link
              to="/catalog"
              className="btn-primary inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm"
            >
              Explore Catalog
              <ArrowRight className="w-4 h-4" strokeWidth={2} />
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden p-2 rounded-lg text-[#A8B5C9] hover:text-[#F7F9FC] hover:bg-[#19263D] border border-[#5BAEE7]/25"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {mobileOpen && (
          <div className="md:hidden border-t border-[#5BAEE7]/25 bg-[#151F34] px-4 py-4 space-y-3">
            <NavLink
              to="/"
              end
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `block py-2 text-sm font-medium ${
                  isActive ? 'text-[#35BDF2]' : 'text-[#A8B5C9]'
                }`
              }
            >
              Home
            </NavLink>
            <NavLink
              to="/catalog"
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `block py-2 text-sm font-medium ${
                  isActive ? 'text-[#35BDF2]' : 'text-[#A8B5C9]'
                }`
              }
            >
              Formulations
            </NavLink>
            <button
              type="button"
              onClick={() => handleSectionNav('how-it-works')}
              className="block w-full text-left py-2 text-sm font-medium text-[#A8B5C9]"
            >
              How It Works
            </button>
            <button
              type="button"
              onClick={() => handleSectionNav('about-architecture')}
              className="block w-full text-left py-2 text-sm font-medium text-[#A8B5C9]"
            >
              About
            </button>
            <div className="pt-2 border-t border-[#5BAEE7]/20">
              <Link
                to="/catalog"
                onClick={() => setMobileOpen(false)}
                className="btn-primary w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm"
              >
                Explore Catalog
                <ArrowRight className="w-4 h-4" strokeWidth={2} />
              </Link>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      <footer className="bg-[#151F34] border-t border-[#5BAEE7]/25 mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pb-8 border-b border-[#5BAEE7]/20">
            <div className="space-y-3">
              <BrandWordmark to="/" />
              <p className="text-sm text-[#A8B5C9] leading-relaxed max-w-sm">
                Privacy-first B2B pharmaceutical contract manufacturing sourcing platform
                engineered with masked manufacturer identities and direct RFQ coordination.
              </p>
            </div>

            <div className="space-y-2.5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#F7F9FC]">
                Public Storefront
              </h3>
              <ul className="space-y-2 text-sm text-[#A8B5C9]">
                <li>
                  <Link to="/" className="hover:text-[#35BDF2] transition-colors">
                    Overview
                  </Link>
                </li>
                <li>
                  <Link to="/catalog" className="hover:text-[#35BDF2] transition-colors">
                    Masked Formulation Catalog
                  </Link>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleSectionNav('how-it-works')}
                    className="hover:text-[#35BDF2] transition-colors"
                  >
                    Sourcing Workflow
                  </button>
                </li>
              </ul>
            </div>

            <div className="space-y-2.5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#F7F9FC]">
                Internal Demonstration Boundary
              </h3>
              <p className="text-xs text-[#A8B5C9] leading-relaxed">
                Manufacturer identities, facility addresses, and license records are stored
                exclusively in the authenticated internal Plant Vault and are never exposed
                in the public storefront.
              </p>
              <div className="pt-1">
                <Link
                  to="/admin"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#48C9E8] hover:text-[#35BDF2] transition-colors"
                >
                  <Lock className="w-3.5 h-3.5" strokeWidth={2} />
                  Internal Admin Console (Demo Access)
                </Link>
              </div>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#A8B5C9]">
            <div className="inline-flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#35BDF2]" strokeWidth={2} />
              <span>
                Prototype Notice: Formulations displayed in this demo use fictional sample
                data and do not represent real manufacturers or commercial medicines.
              </span>
            </div>
            <span className="shrink-0 text-[#74849E]">JollyRx Platform Prototype</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
