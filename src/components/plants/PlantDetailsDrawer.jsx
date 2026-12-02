import { X, Edit2 } from 'lucide-react';
import { FieldVisibilityBadge, StatusBadge } from '../common/StatusBadge';
import { formatDateTime, formatUnits } from '../../utils/formatters';

export function PlantDetailsDrawer({ plant, onClose, onEdit }) {
  if (!plant) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#080D18]/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-lg bg-[#151F34] border-l border-[#5BAEE7]/25 h-full flex flex-col shadow-elevated">
        <div className="px-6 py-5 border-b border-[#5BAEE7]/20 flex items-start justify-between gap-4">
          <div>
            <span className="font-mono text-xs font-semibold text-[#35BDF2]">
              {plant.nodeId}
            </span>
            <h2 className="mt-1 text-lg font-bold text-[#F7F9FC]">
              {plant.realPlantName}
            </h2>
            <div className="mt-2 flex items-center gap-2">
              <StatusBadge status={plant.publicationStatus} />
              <span className="text-[11px] font-mono text-[#74849E]">{plant.id}</span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#A8B5C9] hover:text-[#F7F9FC] hover:bg-[#22314B]"
            aria-label="Close plant details"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          <section className="p-4 rounded-lg bg-[#10182A] border border-[#DB4DDB]/30 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#F7F9FC]">
                Confidential Vault Fields
              </h3>
              <FieldVisibilityBadge visibility="confidential" />
            </div>

            <dl className="space-y-3 text-xs">
              <div>
                <dt className="text-[#74849E]">Real Plant Name</dt>
                <dd className="mt-0.5 text-sm font-medium text-[#F7F9FC]">
                  {plant.realPlantName}
                </dd>
              </div>
              <div>
                <dt className="text-[#74849E]">Factory Address</dt>
                <dd className="mt-0.5 text-[#A8B5C9] leading-relaxed">
                  {plant.factoryAddress}
                </dd>
              </div>
              <div>
                <dt className="text-[#74849E]">License Number</dt>
                <dd className="mt-0.5 font-mono text-[#F7F9FC]">{plant.licenseNumber}</dd>
              </div>
              {plant.confidentialNotes && (
                <div>
                  <dt className="text-[#74849E]">Internal Notes</dt>
                  <dd className="mt-0.5 text-[#A8B5C9] leading-relaxed">
                    {plant.confidentialNotes}
                  </dd>
                </div>
              )}
            </dl>
          </section>

          <section className="p-4 rounded-lg bg-[#19263D] border border-[#35BDF2]/30 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#F7F9FC]">
                Sanitized Public Catalog Projection
              </h3>
              <FieldVisibilityBadge visibility="public" />
            </div>

            <dl className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <dt className="text-[#74849E]">Masked Node ID</dt>
                <dd className="mt-0.5 font-mono font-semibold text-[#35BDF2]">
                  {plant.nodeId}
                </dd>
              </div>
              <div>
                <dt className="text-[#74849E]">Molecule</dt>
                <dd className="mt-0.5 font-medium text-[#F7F9FC]">{plant.molecule}</dd>
              </div>
              <div>
                <dt className="text-[#74849E]">Dosage Form</dt>
                <dd className="mt-0.5 font-medium text-[#F7F9FC]">{plant.dosageForm}</dd>
              </div>
              <div>
                <dt className="text-[#74849E]">Certification</dt>
                <dd className="mt-0.5 font-medium text-[#F7F9FC]">
                  {plant.certification}
                </dd>
              </div>
              <div>
                <dt className="text-[#74849E]">MOQ</dt>
                <dd className="mt-0.5 font-medium text-[#F7F9FC]">
                  {formatUnits(plant.moq)}
                </dd>
              </div>
              <div>
                <dt className="text-[#74849E]">Last Updated</dt>
                <dd className="mt-0.5 text-[#A8B5C9]">{formatDateTime(plant.updatedAt)}</dd>
              </div>
            </dl>
          </section>
        </div>

        <div className="px-6 py-4 border-t border-[#5BAEE7]/20 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="btn-secondary px-4 py-2 rounded-lg text-sm"
          >
            Close
          </button>
          <button
            type="button"
            onClick={() => onEdit(plant)}
            className="btn-primary inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm"
          >
            <Edit2 className="w-4 h-4" />
            Edit Plant
          </button>
        </div>
      </div>
    </div>
  );
}
