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
        <div className="py-20 flex items-center justify-center gap-3 text-sm text-[#656D78]">
          <Loader2 className="w-5 h-5 text-[#B51226] animate-spin" />
          <span>Loading formulation projections...</span>
        </div>
      ) : error ? (
        <div className="surface-panel p-6 flex items-start gap-3 text-sm text-[#A80F20]">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      ) : (
        <div className="space-y-5">
          <div className="p-4 rounded-md bg-[#FFFFFF] border border-[#DDE0E4] flex flex-wrap items-center justify-between gap-3 text-xs text-[#656D78]">
            <div className="flex items-center gap-2">
              <FieldVisibilityBadge visibility="public" />
              <span>
                Only the 5 approved fields shown below are returned by{' '}
                <code className="font-mono font-semibold text-[#171B22]">
                  /api/public/formulations
                </code>
                .
              </span>
            </div>
            <Link
              to="/catalog"
              className="inline-flex items-center gap-1.5 text-[#B51226] hover:text-[#A80F20] font-semibold"
            >
              Open Public Catalog
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {plants.map((plant) => (
              <div
                key={plant.id}
                className="formulation-card p-5 flex flex-col justify-between space-y-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-sm font-bold text-[#B51226]">
                      {plant.nodeId}
                    </span>
                    <StatusBadge status={plant.publicationStatus} />
                  </div>

                  <h3 className="mt-3 text-lg font-semibold text-[#171B22]">
                    {plant.molecule}
                  </h3>

                  <dl className="mt-4 space-y-2 text-xs">
                    <div className="flex justify-between">
                      <dt className="text-[#656D78]">Dosage Form</dt>
                      <dd className="font-medium text-[#171B22]">{plant.dosageForm}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-[#656D78]">Certification</dt>
                      <dd className="font-medium text-[#171B22]">
                        {plant.certification}
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-[#656D78]">MOQ</dt>
                      <dd className="font-medium text-[#171B22]">
                        {formatUnits(plant.moq)}
                      </dd>
                    </div>
                  </dl>
                </div>

                <div className="pt-4 border-t border-[#E8EAED] flex items-center justify-between gap-2">
                  <button
                    type="button"
                    disabled={updatingId === plant.id}
                    onClick={() => togglePublish(plant)}
                    className="btn-secondary flex-1 py-2 px-3 rounded-md text-xs inline-flex items-center justify-center gap-1.5"
                  >
                    <Globe className="w-3.5 h-3.5 text-[#B51226]" />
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
