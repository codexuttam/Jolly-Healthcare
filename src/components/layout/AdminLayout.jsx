import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Shield,
  FlaskConical,
  FileText,
  GitBranch,
  Settings,
  LogOut,
  ExternalLink,
  Lock,
  Menu,
  X,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import { BrandWordmark } from '../common/BrandWordmark';
import { StatusBadge } from '../common/StatusBadge';
import { HeroMetallicWaves } from '../waves/HeroMetallicWaves';
import { useAdminAuth } from '../../hooks/useAdminAuth';

const NAV_ITEMS = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/plants', label: 'Plant Vault', icon: Shield },
  { to: '/admin/formulations', label: 'Formulations', icon: FlaskConical },
  { to: '/admin/rfqs', label: 'RFQ Inquiries', icon: FileText },
  { to: '/admin/integrations', label: 'Integrations', icon: GitBranch },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
];

function AdminLoginGate() {
  const { login } = useAdminAuth();
  const [passcode, setPasscode] = useState('jollyrx-internal-2026');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(passcode);
    } catch (err) {
      setError(err.message || 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="relative min-h-screen bg-[#F4F5F6] text-[#171B22] flex flex-col items-center justify-center px-4 py-12 overflow-hidden">
      <HeroMetallicWaves />

      <div className="relative z-10 w-full max-w-md bg-[#FFFFFF] border border-[#DDE0E4] rounded-lg shadow-modal overflow-hidden">
        <div className="h-[3px] w-full bg-gradient-to-r from-[#A80F20] via-[#B51226] to-[#D52C40]" />
        <div className="p-8">
          <div className="flex items-center justify-between mb-6">
            <BrandWordmark to="/" compact />
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium bg-[#B51226]/10 text-[#A80F20] border border-[#B51226]/30">
              <Lock className="w-3.5 h-3.5" strokeWidth={2} />
              Internal Boundary
            </span>
          </div>

          <h1 className="text-xl font-semibold text-[#171B22]">
            Internal Admin Console
          </h1>
          <p className="mt-2 text-sm text-[#656D78] leading-relaxed">
            Authenticate to access the confidential Plant Vault, RFQ mapping desk, and
            Zoho integration controls.
          </p>

          <div className="mt-4 p-3 rounded-md bg-[#F4F5F6] border border-[#DDE0E4] text-xs text-[#656D78]">
            <span className="font-semibold text-[#171B22]">Prototype Demo Passcode:</span>{' '}
            <code className="font-mono font-semibold text-[#B51226]">
              jollyrx-internal-2026
            </code>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="admin-passcode"
                className="block text-xs font-medium text-[#171B22] mb-1.5"
              >
                Internal Access Passcode
              </label>
              <input
                id="admin-passcode"
                type="password"
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                className="input-field w-full px-3.5 py-2.5 text-sm"
                placeholder="Enter internal passcode"
                required
              />
            </div>

            {error && (
              <div className="flex items-start gap-2 p-3 rounded-md bg-[#B51226]/8 border border-[#B51226]/30 text-xs text-[#A80F20]">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="btn-primary w-full py-2.5 px-4 rounded-md text-sm inline-flex items-center justify-center gap-2"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Verifying Access...
                </>
              ) : (
                'Enter Internal Console'
              )}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-[#E8EAED] flex items-center justify-between text-xs">
            <Link
              to="/"
              className="text-[#656D78] hover:text-[#B51226] transition-colors font-medium"
            >
              Return to Public Storefront
            </Link>
            <span className="text-[#656D78]">Demo Auth Gate</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export function AdminLayout({ children, title, subtitle }) {
  const { isAuthenticated, checking, role, logout } = useAdminAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

  if (checking) {
    return (
      <div className="min-h-screen bg-[#F4F5F6] text-[#171B22] flex items-center justify-center">
        <div className="flex items-center gap-3 text-sm text-[#656D78]">
          <Loader2 className="w-5 h-5 text-[#B51226] animate-spin" />
          Verifying internal admin session...
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <AdminLoginGate />;
  }

  async function handleLogout() {
    await logout();
    navigate('/admin');
  }

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#F4F5F6] border-r border-[#DDE0E4]">
      <div className="h-20 px-5 flex items-center justify-between border-b border-[#DDE0E4]">
        <div>
          <BrandWordmark to="/admin" compact />
          <div className="mt-1 text-[10px] font-medium tracking-[0.14em] text-[#A80F20] uppercase">
            INTERNAL ADMIN CONSOLE
          </div>
        </div>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden p-1.5 rounded text-[#656D78] hover:text-[#171B22]"
          aria-label="Close sidebar"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={() => setSidebarOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3.5 py-2.5 rounded text-sm font-medium transition-colors duration-200 ${
                isActive
                  ? 'bg-[#FFFFFF] text-[#A80F20] border border-[#DDE0E4] border-l-2 border-l-[#B51226] shadow-panel'
                  : 'text-[#252A32] hover:text-[#171B22] hover:bg-[#E8EAED]/65 border border-transparent'
              }`
            }
          >
            <Icon className="w-4 h-4 shrink-0" strokeWidth={1.75} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="p-4 border-t border-[#DDE0E4] space-y-2.5">
        <div className="px-3 py-2 rounded bg-[#FFFFFF] border border-[#DDE0E4]">
          <div className="text-[11px] text-[#656D78]">Signed in as</div>
          <div className="text-xs font-semibold text-[#171B22] truncate mt-0.5">
            {role || 'Internal Admin (Demo)'}
          </div>
        </div>

        <Link
          to="/catalog"
          className="flex items-center justify-between px-3 py-2 rounded text-xs font-medium text-[#656D78] hover:text-[#171B22] hover:bg-[#E8EAED]/60 transition-colors"
        >
          <span>View Public Storefront</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </Link>

        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-2 px-3 py-2 rounded text-xs font-semibold text-[#A80F20] hover:bg-[#F8E9EB] transition-colors"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F4F5F6] text-[#171B22] flex">
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-64 max-w-[80vw] h-full">{sidebarContent}</div>
          <div
            className="flex-1 bg-[#171B22]/40 backdrop-blur-[2px]"
            onClick={() => setSidebarOpen(false)}
          />
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-20 bg-[#FFFFFF]/95 backdrop-blur-sm border-b border-[#DDE0E4] px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-md text-[#656D78] hover:text-[#171B22] bg-[#F4F5F6] border border-[#DDE0E4]"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="text-lg sm:text-xl font-semibold text-[#171B22] truncate">
                {title}
              </h1>
              {subtitle && (
                <p className="text-xs text-[#656D78] truncate mt-0.5">{subtitle}</p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <StatusBadge status="local-demo" label="Prototype Demo Environment" />
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
