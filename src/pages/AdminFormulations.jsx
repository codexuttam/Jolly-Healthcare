import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, Globe, Loader2, AlertCircle } from 'lucide-react';
import { AdminLayout } from '../components/layout/AdminLayout';
import { FieldVisibilityBadge, StatusBadge } from '../components/common/StatusBadge';
import { fetchPlantVault, updatePlantRecord } from '../services/creatorService';
import { formatUnits } from '../utils/formatters';

export function AdminFormulations() {
  const [plants, setPlants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatingId, setUpdatingId] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError('');
      try {
        const res = await fetchPlantVault();
        if (active) setPlants(Array.isArray(res.data) ? res.data : []);
      } catch (err) {
        if (active) setError(err.message || 'Failed to load formulations.');
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  async function togglePublish(plant) {
    const nextStatus =
      plant.publicationStatus === 'Published' ? 'Unpublished' : 'Published';
    setUpdatingId(plant.id);
    try {
      const res = await updatePlantRecord(plant.id, {
        publicationStatus: nextStatus,
      });
      setPlants((prev) => prev.map((p) => (p.id === plant.id ? res.data : p)));
    } catch (err) {
      setError(err.message || 'Failed to update publication status.');
    } finally {
      setUpdatingId('');
    }
  }

  return (
    <AdminLayout
      title="Published Formulations"
      subtitle="Control which masked formulations are exposed to the public storefront"
    >
      {loading ? (
        <div className="py-20 flex items-center justify-center gap-3 text-sm text-[#A8B5C9]">
          <Loader2 className="w-5 h-5 text-[#35BDF2] animate-spin" />
          <span>Loading formulation projections...</span>
        </div>
      ) : error ? (
        <div className="surface-panel p-6 flex items-start gap-3 text-sm text-rose-200">
          <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      ) : (
        <div className="space-y-5">
          <div className="p-4 rounded-lg bg-[#151F34] border border-[#5BAEE7]/25 flex flex-wrap items-center justify-between gap-3 text-xs text-[#A8B5C9]">
            <div className="flex items-center gap-2">
              <FieldVisibilityBadge visibility="public" />
              <span>
                Only the 5 approved fields shown below are returned by{' '}
                <code className="font-mono text-[#35BDF2]">/api/public/formulations</code>.
              </span>
            </div>
            <Link
              to="/catalog"
              className="inline-flex items-center gap-1.5 text-[#35BDF2] hover:text-[#48C9E8] font-medium"
            >
              Open Public Catalog
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {plants.map((plant) => (
              <div
                key={plant.id}
                className="gradient-border-card p-5 flex flex-col justify-between space-y-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-sm font-bold text-[#35BDF2]">
                      {plant.nodeId}
                    </span>
                    <StatusBadge status={plant.publicationStatus} />
                  </div>

                  <h3 className="mt-3 text-lg font-bold text-[#F7F9FC]">
                    {plant.molecule}
                  </h3>

                  <dl className="mt-4 space-y-2 text-xs">
                    <div className="flex justify-between">
                      <dt className="text-[#A8B5C9]">Dosage Form</dt>
                      <dd className="font-medium text-[#F7F9FC]">{plant.dosageForm}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-[#A8B5C9]">Certification</dt>
                      <dd className="font-medium text-[#F7F9FC]">
                        {plant.certification}
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-[#A8B5C9]">MOQ</dt>
                      <dd className="font-medium text-[#F7F9FC]">
                        {formatUnits(plant.moq)}
                      </dd>
                    </div>
                  </dl>
                </div>

                <div className="pt-4 border-t border-[#5BAEE7]/20 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    disabled={updatingId === plant.id}
                    onClick={() => togglePublish(plant)}
                    className="btn-secondary flex-1 py-2 px-3 rounded-lg text-xs inline-flex items-center justify-center gap-1.5"
                  >
                    <Globe className="w-3.5 h-3.5 text-[#48C9E8]" />
                    {plant.publicationStatus === 'Published'
                      ? 'Unpublish'
                      : 'Publish to Catalog'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
