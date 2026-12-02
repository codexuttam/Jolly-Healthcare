import { BrowserRouter, Link, Route, Routes } from 'react-router-dom';
import { AdminAuthProvider } from './hooks/useAdminAuth';
import { Home } from './pages/Home';
import { Catalog } from './pages/Catalog';
import { FormulationDetails } from './pages/FormulationDetails';
import { AdminDashboard } from './pages/AdminDashboard';
import { PlantVault } from './pages/PlantVault';
import { AdminFormulations } from './pages/AdminFormulations';
import { RFQManagement } from './pages/RFQManagement';
import { Integrations } from './pages/Integrations';
import { AdminSettings } from './pages/AdminSettings';
import { PublicLayout } from './components/layout/PublicLayout';

function NotFoundPage() {
  return (
    <PublicLayout>
      <div className="max-w-lg mx-auto px-4 py-24 text-center space-y-4">
        <span className="font-mono text-sm font-bold text-[#B51226]">404</span>
        <h1 className="text-2xl font-semibold text-[#171B22]">Page Not Found</h1>
        <p className="text-sm text-[#656D78]">
          The requested route does not exist on the JollyRx platform.
        </p>
        <Link
          to="/"
          className="btn-primary inline-flex items-center justify-center px-5 py-2.5 rounded-md text-sm"
        >
          Return to Home
        </Link>
      </div>
    </PublicLayout>
  );
}

export default function App() {
  return (
    <AdminAuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Storefront Routes */}
          <Route path="/" element={<Home />} />
          <Route path="/catalog" element={<Catalog />} />
          <Route path="/catalog/:nodeId" element={<FormulationDetails />} />

          {/* Internal Admin Console Routes */}
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/plants" element={<PlantVault />} />
          <Route path="/admin/formulations" element={<AdminFormulations />} />
          <Route path="/admin/rfqs" element={<RFQManagement />} />
          <Route path="/admin/integrations" element={<Integrations />} />
          <Route path="/admin/settings" element={<AdminSettings />} />

          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </BrowserRouter>
    </AdminAuthProvider>
  );
}
