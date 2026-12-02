import { useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, ArrowRight, ShieldCheck, Lock } from 'lucide-react';
import { BrandWordmark } from '../common/BrandWordmark';
import { FooterMetallicWaves } from '../waves/FooterMetallicWaves';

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

  const navLinkClass = ({ isActive }) =>
    `relative py-2 text-sm font-medium transition-colors duration-200 ${
      isActive
        ? 'text-[#171B22] after:content-[""] after:absolute after:left-0 after:right-0 after:bottom-0 after:h-[2px] after:bg-[#B51226]'
        : 'text-[#656D78] hover:text-[#171B22] after:content-[""] after:absolute after:left-0 after:right-0 after:bottom-0 after:h-[2px] after:bg-[#B51226] after:scale-x-0 hover:after:scale-x-100 after:origin-left after:transition-transform after:duration-200'
    }`;

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F5F6] text-[#252A32]">
      <header className="sticky top-0 z-40 bg-[#FFFFFF]/92 backdrop-blur-sm border-b border-[#DDE0E4]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-6">
          <BrandWordmark to="/" inlineSubtitle />

          <nav className="hidden md:flex items-center gap-8" aria-label="Primary Navigation">
            <NavLink to="/" end className={navLinkClass}>
              Home
            </NavLink>
            <NavLink to="/catalog" className={navLinkClass}>
              Formulations
            </NavLink>
            <button
              type="button"
              onClick={() => handleSectionNav('how-it-works')}
              className="relative py-2 text-sm font-medium text-[#656D78] hover:text-[#171B22] transition-colors duration-200 after:content-[''] after:absolute after:left-0 after:right-0 after:bottom-0 after:h-[2px] after:bg-[#B51226] after:scale-x-0 hover:after:scale-x-100 after:origin-left after:transition-transform after:duration-200"
            >
              How It Works
            </button>
            <button
              type="button"
              onClick={() => handleSectionNav('privacy-architecture')}
              className="relative py-2 text-sm font-medium text-[#656D78] hover:text-[#171B22] transition-colors duration-200 after:content-[''] after:absolute after:left-0 after:right-0 after:bottom-0 after:h-[2px] after:bg-[#B51226] after:scale-x-0 hover:after:scale-x-100 after:origin-left after:transition-transform after:duration-200"
            >
              About
            </button>
          </nav>

          <div className="hidden md:flex items-center gap-3">
            <Link
              to="/catalog"
              className="btn-primary inline-flex items-center gap-2 px-4 py-2.5 rounded text-sm"
            >
              Explore Catalog
              <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden p-2 rounded text-[#656D78] hover:text-[#171B22] hover:bg-[#F4F5F6] border border-[#DDE0E4] transition-colors"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {mobileOpen && (
          <div className="md:hidden border-t border-[#DDE0E4] bg-[#FFFFFF] px-4 py-4 space-y-2">
            <NavLink
              to="/"
              end
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `block py-2 text-sm font-medium ${
                  isActive ? 'text-[#A80F20]' : 'text-[#656D78]'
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
                  isActive ? 'text-[#A80F20]' : 'text-[#656D78]'
                }`
              }
            >
              Formulations
            </NavLink>
            <button
              type="button"
              onClick={() => handleSectionNav('how-it-works')}
              className="block w-full text-left py-2 text-sm font-medium text-[#656D78]"
            >
              How It Works
            </button>
            <button
              type="button"
              onClick={() => handleSectionNav('privacy-architecture')}
              className="block w-full text-left py-2 text-sm font-medium text-[#656D78]"
            >
              About
            </button>
            <div className="pt-3 border-t border-[#E8EAED]">
              <Link
                to="/catalog"
                onClick={() => setMobileOpen(false)}
                className="btn-primary w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded text-sm"
              >
                Explore Catalog
                <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
              </Link>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      <footer className="relative overflow-hidden bg-[#FFFFFF] border-t border-[#DDE0E4]">
        <FooterMetallicWaves />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-[#E8EAED]">
            <div className="md:col-span-5 space-y-3">
              <BrandWordmark to="/" />
              <p className="text-sm text-[#656D78] leading-relaxed max-w-sm">
                Privacy-first B2B pharmaceutical contract manufacturing infrastructure
                connecting buyers with anonymized manufacturing capabilities through
                unique Node IDs.
              </p>
            </div>

            <div className="md:col-span-3 space-y-3">
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#171B22]">
                Platform
              </h3>
              <ul className="space-y-2 text-sm text-[#656D78]">
                <li>
                  <Link to="/" className="hover:text-[#A80F20] transition-colors">
                    Home
                  </Link>
                </li>
                <li>
                  <Link to="/catalog" className="hover:text-[#A80F20] transition-colors">
                    Formulations
                  </Link>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleSectionNav('how-it-works')}
                    className="hover:text-[#A80F20] transition-colors"
                  >
                    How It Works
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleSectionNav('privacy-architecture')}
                    className="hover:text-[#A80F20] transition-colors"
                  >
                    Confidential Architecture
                  </button>
                </li>
              </ul>
            </div>

            <div className="md:col-span-4 space-y-3">
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#171B22]">
                Internal Operations Boundary
              </h3>
              <p className="text-xs text-[#656D78] leading-relaxed">
                Confidential plant identities, factory addresses, and regulatory license
                numbers are isolated within the authenticated internal Plant Vault.
              </p>
              <div className="pt-1">
                <Link
                  to="/admin"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#A80F20] hover:text-[#B51226] transition-colors"
                >
                  <Lock className="w-3.5 h-3.5" strokeWidth={1.75} />
                  Internal Admin Console (Demo Access)
                </Link>
              </div>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#656D78]">
            <div className="inline-flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#A80F20] shrink-0" strokeWidth={1.75} />
              <span>
                Prototype Notice: Formulations displayed use fictional sample records and
                do not represent real manufacturers or commercial medicines.
              </span>
            </div>
            <span className="shrink-0 text-[#9299A3]">
              &copy; {new Date().getFullYear()} JollyRx. All rights reserved.
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
