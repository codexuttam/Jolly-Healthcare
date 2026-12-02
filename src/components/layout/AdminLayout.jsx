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
    <div className="min-h-screen bg-[#10182A] text-[#F7F9FC] flex flex-col items-center justify-center px-4 py-12 hero-tech-grid">
      <div className="w-full max-w-md gradient-border-card p-8 shadow-elevated">
        <div className="flex items-center justify-between mb-6">
          <BrandWordmark to="/" compact />
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-[#DB4DDB]/15 text-[#F09BF0] border border-[#DB4DDB]/35">
            <Lock className="w-3.5 h-3.5" strokeWidth={2} />
            Internal Boundary
          </span>
        </div>

        <h1 className="text-xl font-bold text-[#F7F9FC]">
          Internal Admin Console
        </h1>
        <p className="mt-2 text-sm text-[#A8B5C9] leading-relaxed">
          Authenticate to access the confidential Plant Vault, RFQ mapping desk, and Zoho
          integration controls.
        </p>

        <div className="mt-4 p-3 rounded-lg bg-[#151F34] border border-[#5BAEE7]/25 text-xs text-[#A8B5C9]">
          <span className="font-semibold text-[#48C9E8]">Prototype Demo Passcode:</span>{' '}
          <code className="font-mono text-[#F7F9FC]">jollyrx-internal-2026</code>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="admin-passcode"
              className="block text-xs font-medium text-[#A8B5C9] mb-1.5"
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
            <div className="flex items-start gap-2 p-3 rounded-lg bg-rose-500/15 border border-rose-400/35 text-xs text-rose-200">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="btn-primary w-full py-2.5 px-4 rounded-lg text-sm inline-flex items-center justify-center gap-2"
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

        <div className="mt-6 pt-5 border-t border-[#5BAEE7]/20 flex items-center justify-between text-xs">
          <Link
            to="/"
            className="text-[#A8B5C9] hover:text-[#35BDF2] transition-colors"
          >
            Return to Public Storefront
          </Link>
          <span className="text-[#74849E]">Demo Auth Gate</span>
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
      <div className="min-h-screen bg-[#10182A] text-[#F7F9FC] flex items-center justify-center">
        <div className="flex items-center gap-3 text-sm text-[#A8B5C9]">
          <Loader2 className="w-5 h-5 text-[#35BDF2] animate-spin" />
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
    <div className="flex flex-col h-full bg-[#151F34] border-r border-[#5BAEE7]/25">
      <div className="h-20 px-5 flex items-center justify-between border-b border-[#5BAEE7]/20">
        <div>
          <BrandWordmark to="/admin" compact />
          <div className="mt-1 text-[10px] font-semibold tracking-[0.16em] text-[#A16CF2] uppercase">
            INTERNAL ADMIN CONSOLE
          </div>
        </div>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden p-1.5 rounded text-[#A8B5C9] hover:text-[#F7F9FC]"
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
              `flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-[#22314B] text-[#35BDF2] border border-[#35BDF2]/35'
                  : 'text-[#A8B5C9] hover:text-[#F7F9FC] hover:bg-[#19263D] border border-transparent'
              }`
            }
          >
            <Icon className="w-4 h-4 shrink-0" strokeWidth={2} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="p-4 border-t border-[#5BAEE7]/20 space-y-2.5">
        <div className="px-3 py-2 rounded-lg bg-[#10182A] border border-[#5BAEE7]/20">
          <div className="text-[11px] text-[#74849E]">Signed in as</div>
          <div className="text-xs font-medium text-[#F7F9FC] truncate mt-0.5">
            {role || 'Internal Admin (Demo)'}
          </div>
        </div>

        <Link
          to="/catalog"
          className="flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium text-[#A8B5C9] hover:text-[#35BDF2] hover:bg-[#19263D] transition-colors"
        >
          <span>View Public Storefront</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </Link>

        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-rose-300 hover:bg-rose-500/10 transition-colors"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#10182A] text-[#F7F9FC] flex">
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-64 max-w-[80vw] h-full">{sidebarContent}</div>
          <div
            className="flex-1 bg-black/60 backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
          />
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-20 bg-[#10182A]/90 backdrop-blur-md border-b border-[#5BAEE7]/25 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg text-[#A8B5C9] hover:text-[#F7F9FC] bg-[#19263D] border border-[#5BAEE7]/25"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="text-lg sm:text-xl font-bold text-[#F7F9FC] truncate">
                {title}
              </h1>
              {subtitle && (
                <p className="text-xs text-[#A8B5C9] truncate mt-0.5">{subtitle}</p>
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
