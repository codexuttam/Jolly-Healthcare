import { X, Edit2 } from 'lucide-react';
import { FieldVisibilityBadge, StatusBadge } from '../common/StatusBadge';
import { formatDateTime, formatUnits } from '../../utils/formatters';

export function PlantDetailsDrawer({ plant, onClose, onEdit }) {
  if (!plant) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#171B22]/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-lg bg-[#FFFFFF] border-l border-[#DDE0E4] h-full flex flex-col shadow-modal">
        <div className="px-6 py-5 border-b border-[#E8EAED] bg-[#F4F5F6] flex items-start justify-between gap-4">
          <div>
            <span className="font-mono text-xs font-bold text-[#B51226]">
              {plant.nodeId}
            </span>
            <h2 className="mt-1 text-lg font-semibold text-[#171B22]">
              {plant.realPlantName}
            </h2>
            <div className="mt-2 flex items-center gap-2">
              <StatusBadge status={plant.publicationStatus} />
              <span className="text-[11px] font-mono text-[#656D78]">{plant.id}</span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-md text-[#656D78] hover:text-[#171B22] hover:bg-[#E8EAED]/60"
            aria-label="Close plant details"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          <section className="p-4 rounded-md bg-[#F4F5F6] border border-[#DDE0E4] border-l-2 border-l-[#B51226] space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#171B22]">
                Confidential Vault Fields
              </h3>
              <FieldVisibilityBadge visibility="confidential" />
            </div>

            <dl className="space-y-3 text-xs">
              <div>
                <dt className="text-[#656D78]">Real Plant Name</dt>
                <dd className="mt-0.5 text-sm font-semibold text-[#171B22]">
                  {plant.realPlantName}
                </dd>
              </div>
              <div>
                <dt className="text-[#656D78]">Factory Address</dt>
                <dd className="mt-0.5 text-[#171B22] leading-relaxed">
                  {plant.factoryAddress}
                </dd>
              </div>
              <div>
                <dt className="text-[#656D78]">License Number</dt>
                <dd className="mt-0.5 font-mono font-medium text-[#171B22]">
                  {plant.licenseNumber}
                </dd>
              </div>
              {plant.confidentialNotes && (
                <div>
                  <dt className="text-[#656D78]">Internal Notes</dt>
                  <dd className="mt-0.5 text-[#656D78] leading-relaxed">
                    {plant.confidentialNotes}
                  </dd>
                </div>
              )}
            </dl>
          </section>

          <section className="p-4 rounded-md bg-[#FFFFFF] border border-[#DDE0E4] space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#171B22]">
                Sanitized Public Catalog Projection
              </h3>
              <FieldVisibilityBadge visibility="public" />
            </div>

            <dl className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <dt className="text-[#656D78]">Masked Node ID</dt>
                <dd className="mt-0.5 font-mono font-bold text-[#B51226]">
                  {plant.nodeId}
                </dd>
              </div>
              <div>
                <dt className="text-[#656D78]">Molecule</dt>
                <dd className="mt-0.5 font-semibold text-[#171B22]">{plant.molecule}</dd>
              </div>
              <div>
                <dt className="text-[#656D78]">Dosage Form</dt>
                <dd className="mt-0.5 font-medium text-[#171B22]">{plant.dosageForm}</dd>
              </div>
              <div>
                <dt className="text-[#656D78]">Certification</dt>
                <dd className="mt-0.5 font-medium text-[#171B22]">
                  {plant.certification}
                </dd>
              </div>
              <div>
                <dt className="text-[#656D78]">MOQ</dt>
                <dd className="mt-0.5 font-medium text-[#171B22]">
                  {formatUnits(plant.moq)}
                </dd>
              </div>
              <div>
                <dt className="text-[#656D78]">Last Updated</dt>
                <dd className="mt-0.5 text-[#656D78]">{formatDateTime(plant.updatedAt)}</dd>
              </div>
            </dl>
          </section>
        </div>

        <div className="px-6 py-4 border-t border-[#E8EAED] flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="btn-secondary px-4 py-2 rounded-md text-sm"
          >
            Close
          </button>
          <button
            type="button"
            onClick={() => onEdit(plant)}
            className="btn-primary inline-flex items-center gap-2 px-4 py-2 rounded-md text-sm"
          >
            <Edit2 className="w-4 h-4" />
            Edit Plant
          </button>
        </div>
      </div>
    </div>
  );
}
