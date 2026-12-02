import { useEffect, useMemo, useState } from 'react';
import {
  Search,
  Plus,
  Eye,
  Edit2,
  Lock,
  Globe,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import { AdminLayout } from '../components/layout/AdminLayout';
import { FieldVisibilityBadge, StatusBadge } from '../components/common/StatusBadge';
import { PlantFormModal } from '../components/plants/PlantFormModal';
import { PlantDetailsDrawer } from '../components/plants/PlantDetailsDrawer';
import {
  createPlantRecord,
  fetchPlantVault,
  updatePlantRecord,
} from '../services/creatorService';
import { formatUnits } from '../utils/formatters';

export function PlantVault() {
  const [plants, setPlants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [certFilter, setCertFilter] = useState('ALL');
  const [viewingPlant, setViewingPlant] = useState(null);
  const [editingPlant, setEditingPlant] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);

  async function loadPlants() {
    setLoading(true);
    setError('');
    try {
      const res = await fetchPlantVault();
      setPlants(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      setError(err.message || 'Failed to load Plant Vault.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadPlants();
  }, []);

  const certOptions = useMemo(
    () => Array.from(new Set(plants.map((p) => p.certification))).sort(),
    [plants]
  );

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return plants.filter((p) => {
      if (statusFilter !== 'ALL' && p.publicationStatus !== statusFilter) return false;
      if (certFilter !== 'ALL' && p.certification !== certFilter) return false;
      if (!q) return true;
      return (
        p.realPlantName.toLowerCase().includes(q) ||
        p.factoryAddress.toLowerCase().includes(q) ||
        p.licenseNumber.toLowerCase().includes(q) ||
        p.nodeId.toLowerCase().includes(q) ||
        p.molecule.toLowerCase().includes(q)
      );
    });
  }, [plants, searchQuery, statusFilter, certFilter]);

  async function handleSavePlant(payload) {
    if (editingPlant) {
      const res = await updatePlantRecord(editingPlant.id, payload);
      setPlants((prev) =>
        prev.map((item) => (item.id === editingPlant.id ? res.data : item))
      );
      if (viewingPlant && viewingPlant.id === editingPlant.id) {
        setViewingPlant(res.data);
      }
    } else {
      const res = await createPlantRecord(payload);
      setPlants((prev) => [...prev, res.data]);
    }
  }

  return (
    <AdminLayout
      title="Internal Plant Vault"
      subtitle="Authenticated manufacturer registry with explicit confidential vs. public field boundaries"
    >
      <div className="space-y-6">
        {/* Field classification legend & Add action */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 rounded-lg bg-[#151F34] border border-[#5BAEE7]/25">
          <div className="flex flex-wrap items-center gap-3 text-xs text-[#A8B5C9]">
            <FieldVisibilityBadge visibility="confidential" />
            <span>Never leaves internal vault or admin API</span>
            <span className="hidden sm:inline text-[#5BAEE7]/40">|</span>
            <FieldVisibilityBadge visibility="public" />
            <span>Eligible for sanitized catalog synchronization</span>
          </div>

          <button
            type="button"
            onClick={() => {
              setEditingPlant(null);
              setModalOpen(true);
            }}
            className="btn-primary inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-sm shrink-0"
          >
            <Plus className="w-4 h-4" />
            Add Plant
          </button>
        </div>

        {/* Search & Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3">
          <div className="lg:col-span-6 relative">
            <Search className="w-4 h-4 text-[#74849E] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search plant name, address, license, Node ID, or molecule..."
              className="input-field w-full pl-10 pr-4 py-2.5 text-sm"
            />
          </div>

          <div className="lg:col-span-3">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="input-field w-full px-3.5 py-2.5 text-sm"
              aria-label="Filter by publication status"
            >
              <option value="ALL">All Publication Statuses</option>
              <option value="Published">Published</option>
              <option value="Draft">Draft</option>
              <option value="Unpublished">Unpublished</option>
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
              {certOptions.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Data Table */}
        {loading ? (
          <div className="py-20 flex items-center justify-center gap-3 text-sm text-[#A8B5C9]">
            <Loader2 className="w-5 h-5 text-[#35BDF2] animate-spin" />
            <span>Loading Plant Vault records...</span>
          </div>
        ) : error ? (
          <div className="surface-panel p-6 flex items-start gap-3 text-sm text-rose-200">
            <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        ) : (
          <div className="surface-panel overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[1040px]">
                <thead>
                  <tr className="bg-[#151F34] border-b border-[#5BAEE7]/20 text-[11px] font-semibold uppercase tracking-wider text-[#A8B5C9]">
                    <th className="py-3.5 px-4">
                      <span className="inline-flex items-center gap-1 text-[#F09BF0]">
                        <Lock className="w-3 h-3" /> Real Plant Name
                      </span>
                    </th>
                    <th className="py-3.5 px-4">
                      <span className="inline-flex items-center gap-1 text-[#F09BF0]">
                        <Lock className="w-3 h-3" /> Factory Address
                      </span>
                    </th>
                    <th className="py-3.5 px-4">
                      <span className="inline-flex items-center gap-1 text-[#F09BF0]">
                        <Lock className="w-3 h-3" /> License Number
                      </span>
                    </th>
                    <th className="py-3.5 px-4">
                      <span className="inline-flex items-center gap-1 text-[#48C9E8]">
                        <Globe className="w-3 h-3" /> Masked Node ID
                      </span>
                    </th>
                    <th className="py-3.5 px-4">Molecule</th>
                    <th className="py-3.5 px-4">Dosage Form</th>
                    <th className="py-3.5 px-4">Certification</th>
                    <th className="py-3.5 px-4">MOQ</th>
                    <th className="py-3.5 px-4">Publication</th>
                    <th className="py-3.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#5BAEE7]/15 text-xs">
                  {filtered.length === 0 ? (
                    <tr>
                      <td colSpan={10} className="py-10 text-center text-[#A8B5C9]">
                        No matching plant records found.
                      </td>
                    </tr>
                  ) : (
                    filtered.map((plant) => (
                      <tr
                        key={plant.id}
                        className="hover:bg-[#22314B]/40 transition-colors"
                      >
                        <td className="py-3.5 px-4 font-semibold text-[#F7F9FC]">
                          {plant.realPlantName}
                        </td>
                        <td className="py-3.5 px-4 text-[#A8B5C9] max-w-[220px] truncate" title={plant.factoryAddress}>
                          {plant.factoryAddress}
                        </td>
                        <td className="py-3.5 px-4 font-mono text-[#F7F9FC] whitespace-nowrap">
                          {plant.licenseNumber}
                        </td>
                        <td className="py-3.5 px-4 font-mono font-bold text-[#35BDF2] whitespace-nowrap">
                          {plant.nodeId}
                        </td>
                        <td className="py-3.5 px-4 font-medium text-[#F7F9FC] whitespace-nowrap">
                          {plant.molecule}
                        </td>
                        <td className="py-3.5 px-4 text-[#A8B5C9] whitespace-nowrap">
                          {plant.dosageForm}
                        </td>
                        <td className="py-3.5 px-4 text-[#A8B5C9] whitespace-nowrap">
                          {plant.certification}
                        </td>
                        <td className="py-3.5 px-4 text-[#F7F9FC] whitespace-nowrap">
                          {formatUnits(plant.moq)}
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <StatusBadge status={plant.publicationStatus} />
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => setViewingPlant(plant)}
                              className="p-1.5 rounded-md text-[#A8B5C9] hover:text-[#35BDF2] hover:bg-[#151F34] border border-transparent hover:border-[#5BAEE7]/25"
                              title="View Details"
                              aria-label={`View details for ${plant.nodeId}`}
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setEditingPlant(plant);
                                setModalOpen(true);
                              }}
                              className="p-1.5 rounded-md text-[#A8B5C9] hover:text-[#35BDF2] hover:bg-[#151F34] border border-transparent hover:border-[#5BAEE7]/25"
                              title="Edit Plant"
                              aria-label={`Edit ${plant.nodeId}`}
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      <PlantDetailsDrawer
        plant={viewingPlant}
        onClose={() => setViewingPlant(null)}
        onEdit={(plant) => {
          setViewingPlant(null);
          setEditingPlant(plant);
          setModalOpen(true);
        }}
      />

      <PlantFormModal
        isOpen={modalOpen}
        initialPlant={editingPlant}
        onClose={() => setModalOpen(false)}
        onSave={handleSavePlant}
      />
    </AdminLayout>
  );
}
