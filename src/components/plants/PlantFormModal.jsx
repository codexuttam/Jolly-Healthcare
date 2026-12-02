import { useEffect, useState } from 'react';
import { X, Loader2, AlertCircle } from 'lucide-react';
import { FieldVisibilityBadge } from '../common/StatusBadge';

const EMPTY_FORM = {
  realPlantName: '',
  factoryAddress: '',
  licenseNumber: '',
  nodeId: '',
  molecule: '',
  dosageForm: 'Tablets',
  certification: 'WHO-GMP',
  moq: '10000',
  publicationStatus: 'Published',
  confidentialNotes: '',
};

export function PlantFormModal({ isOpen, initialPlant, onClose, onSave }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    setSaving(false);
    if (initialPlant) {
      setForm({
        realPlantName: initialPlant.realPlantName || '',
        factoryAddress: initialPlant.factoryAddress || '',
        licenseNumber: initialPlant.licenseNumber || '',
        nodeId: initialPlant.nodeId || '',
        molecule: initialPlant.molecule || '',
        dosageForm: initialPlant.dosageForm || 'Tablets',
        certification: initialPlant.certification || 'WHO-GMP',
        moq: String(initialPlant.moq ?? ''),
        publicationStatus: initialPlant.publicationStatus || 'Published',
        confidentialNotes: initialPlant.confidentialNotes || '',
      });
    } else {
      setForm(EMPTY_FORM);
    }
  }, [isOpen, initialPlant]);

  if (!isOpen) return null;

  function updateField(key, value) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    const parsedMoq = Number(form.moq);
    if (!Number.isInteger(parsedMoq) || parsedMoq <= 0) {
      setError('MOQ must be a positive whole number.');
      return;
    }

    setSaving(true);
    try {
      await onSave({
        ...form,
        moq: parsedMoq,
      });
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to save plant record.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#171B22]/50 backdrop-blur-[2px] overflow-y-auto"
      role="dialog"
      aria-modal="true"
    >
      <div className="modal-enter w-full max-w-2xl bg-[#FFFFFF] border border-[#DDE0E4] rounded-lg shadow-modal overflow-hidden my-auto">
        <div className="h-[3px] w-full bg-gradient-to-r from-[#A80F20] via-[#B51226] to-[#D52C40]" />
        <div className="flex items-center justify-between px-6 py-4 bg-[#F4F5F6] border-b border-[#E8EAED]">
          <div>
            <h2 className="text-lg font-semibold text-[#171B22]">
              {initialPlant ? 'Edit Plant Vault Record' : 'Register Plant in Vault'}
            </h2>
            <p className="text-xs text-[#656D78] mt-0.5">
              Separate confidential facility metadata from approved public catalog fields.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="p-1.5 rounded-md text-[#656D78] hover:text-[#171B22] hover:bg-[#E8EAED]/60"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-[#E8EAED] pb-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#171B22]">
                Internal Plant Identity
              </span>
              <FieldVisibilityBadge visibility="confidential" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#171B22] mb-1.5">
                  Real Plant Name *
                </label>
                <input
                  type="text"
                  required
                  value={form.realPlantName}
                  onChange={(e) => updateField('realPlantName', e.target.value)}
                  placeholder="Fictional facility name"
                  className="input-field w-full px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#171B22] mb-1.5">
                  License Number *
                </label>
                <input
                  type="text"
                  required
                  value={form.licenseNumber}
                  onChange={(e) => updateField('licenseNumber', e.target.value)}
                  placeholder="DEMO-MFG-XX-2026-004"
                  className="input-field w-full px-3 py-2 text-sm font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#171B22] mb-1.5">
                Factory Address *
              </label>
              <input
                type="text"
                required
                value={form.factoryAddress}
                onChange={(e) => updateField('factoryAddress', e.target.value)}
                placeholder="Fictional industrial estate address"
                className="input-field w-full px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#171B22] mb-1.5">
                Confidential Internal Notes
              </label>
              <textarea
                rows={2}
                value={form.confidentialNotes}
                onChange={(e) => updateField('confidentialNotes', e.target.value)}
                placeholder="Internal sourcing or manufacturing capability notes (never published)"
                className="input-field w-full px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-[#E8EAED] pb-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#171B22]">
                Approved Public Catalog Projection
              </span>
              <FieldVisibilityBadge visibility="public" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#171B22] mb-1.5">
                  Masked Node ID *
                </label>
                <input
                  type="text"
                  required
                  value={form.nodeId}
                  onChange={(e) => updateField('nodeId', e.target.value.toUpperCase())}
                  placeholder="NODE-XX-04"
                  className="input-field w-full px-3 py-2 text-sm font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#171B22] mb-1.5">
                  Molecule *
                </label>
                <input
                  type="text"
                  required
                  value={form.molecule}
                  onChange={(e) => updateField('molecule', e.target.value)}
                  placeholder="e.g. Paracetamol"
                  className="input-field w-full px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#171B22] mb-1.5">
                  Dosage Form *
                </label>
                <input
                  type="text"
                  required
                  value={form.dosageForm}
                  onChange={(e) => updateField('dosageForm', e.target.value)}
                  placeholder="Tablets / Capsules"
                  className="input-field w-full px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#171B22] mb-1.5">
                  Declared Certification *
                </label>
                <input
                  type="text"
                  required
                  value={form.certification}
                  onChange={(e) => updateField('certification', e.target.value)}
                  placeholder="WHO-GMP / Schedule M"
                  className="input-field w-full px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#171B22] mb-1.5">
                  MOQ (units) *
                </label>
                <input
                  type="number"
                  min={1}
                  step={1}
                  required
                  value={form.moq}
                  onChange={(e) => updateField('moq', e.target.value)}
                  className="input-field w-full px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#171B22] mb-1.5">
                  Publication Status
                </label>
                <select
                  value={form.publicationStatus}
                  onChange={(e) => updateField('publicationStatus', e.target.value)}
                  className="input-field w-full px-3 py-2 text-sm"
                >
                  <option value="Published">Published</option>
                  <option value="Draft">Draft</option>
                  <option value="Unpublished">Unpublished</option>
                </select>
              </div>
            </div>
          </div>

          {error && (
            <div className="flex items-start gap-2 p-3 rounded-md bg-[#B51226]/8 border border-[#B51226]/30 text-xs text-[#A80F20]">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div className="pt-3 border-t border-[#E8EAED] flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="btn-secondary px-4 py-2 rounded-md text-sm"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="btn-primary inline-flex items-center gap-2 px-5 py-2 rounded-md text-sm"
            >
              {saving && <Loader2 className="w-4 h-4 animate-spin" />}
              {initialPlant ? 'Save Changes' : 'Create Plant Record'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
