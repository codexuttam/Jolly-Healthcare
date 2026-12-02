import { ShieldCheck, Lock, Server } from 'lucide-react';
import { AdminLayout } from '../components/layout/AdminLayout';

export function AdminSettings() {
  return (
    <AdminLayout
      title="Platform Settings & Privacy Policy"
      subtitle="Boundary rules governing confidential plant data, admin authentication, and Zoho credentials"
    >
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="surface-panel p-6 space-y-3">
          <div className="flex items-center gap-2 text-[#35BDF2]">
            <ShieldCheck className="w-5 h-5" />
            <h2 className="text-base font-bold text-[#F7F9FC]">
              Masked Manufacturer Privacy Rule
            </h2>
          </div>
          <p className="text-xs text-[#A8B5C9] leading-relaxed">
            All public catalog API endpoints pass internal Plant Vault records through a
            strict server-side sanitizer. Real Plant Name, Factory Address, License
            Number, internal identifiers, and confidential notes are excluded from public
            JSON payloads and frontend bundles.
          </p>
        </div>

        <div className="surface-panel p-6 space-y-3">
          <div className="flex items-center gap-2 text-[#A16CF2]">
            <Lock className="w-5 h-5" />
            <h2 className="text-base font-bold text-[#F7F9FC]">
              Internal Admin Access Boundary
            </h2>
          </div>
          <p className="text-xs text-[#A8B5C9] leading-relaxed">
            This prototype uses a server-validated demo passcode gate (
            <code className="font-mono text-[#F7F9FC]">ADMIN_DEMO_PASSCODE</code>) to
            separate internal operations from the public storefront. For production
            deployment, replace this gate with your organization SSO or Zoho OAuth
            identity provider.
          </p>
        </div>

        <div className="surface-panel p-6 space-y-3 lg:col-span-2">
          <div className="flex items-center gap-2 text-[#48C9E8]">
            <Server className="w-5 h-5" />
            <h2 className="text-base font-bold text-[#F7F9FC]">
              Credential Storage &amp; Documentation
            </h2>
          </div>
          <p className="text-xs text-[#A8B5C9] leading-relaxed">
            Zoho OAuth 2.0 client secrets and refresh tokens must be stored exclusively in
            server-side environment variables (never in{' '}
            <code className="font-mono text-[#F7F9FC]">VITE_*</code> client variables).
            Refer to <code className="font-mono text-[#35BDF2]">.env.example</code> and{' '}
            <code className="font-mono text-[#35BDF2]">docs/ZOHO_INTEGRATION.md</code>{' '}
            for complete Zoho Creator API v2.1, Deluge, and Zoho Commerce Store API v1
            configuration instructions.
          </p>
        </div>
      </div>
    </AdminLayout>
  );
}
