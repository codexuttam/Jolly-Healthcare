import { useEffect, useState } from 'react';
import {
  X,
  Send,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Lock,
  ShieldCheck,
} from 'lucide-react';
import { submitPublicRFQ } from '../../services/rfqService';
import { formatUnits } from '../../utils/formatters';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function RFQModal({ isOpen, formulation, onClose }) {
  const [buyerName, setBuyerName] = useState('');
  const [buyerEmail, setBuyerEmail] = useState('');
  const [targetQuantity, setTargetQuantity] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmation, setConfirmation] = useState(null);

  useEffect(() => {
    if (isOpen && formulation) {
      setBuyerName('');
      setBuyerEmail('');
      setTargetQuantity(formulation.moq ? String(formulation.moq) : '');
      setFieldErrors({});
      setSubmitError('');
      setSubmitting(false);
      setConfirmation(null);
    }
  }, [isOpen, formulation]);

  useEffect(() => {
    if (!isOpen) return undefined;
    function onKeyDown(e) {
      if (e.key === 'Escape' && !submitting) {
        onClose();
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, submitting, onClose]);

  if (!isOpen || !formulation) return null;

  function validateForm() {
    const errors = {};
    const trimmedName = buyerName.trim();
    const trimmedEmail = buyerEmail.trim();
    const trimmedQty = String(targetQuantity).trim();
    const parsedQty = Number(trimmedQty);

    if (!trimmedName) {
      errors.buyerName = 'Buyer name is required.';
    } else if (trimmedName.length < 2) {
      errors.buyerName = 'Enter at least 2 characters for buyer name.';
    }

    if (!trimmedEmail) {
      errors.buyerEmail = 'Email address is required.';
    } else if (!EMAIL_REGEX.test(trimmedEmail)) {
      errors.buyerEmail = 'Enter a valid email address (for example, buyer@company.com).';
    }

    if (!trimmedQty) {
      errors.targetQuantity = 'Target quantity is required.';
    } else if (!Number.isInteger(parsedQty) || parsedQty <= 0) {
      errors.targetQuantity = 'Target quantity must be a positive whole number greater than zero.';
    }

    return errors;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (submitting || confirmation) return;

    setSubmitError('');
    const errors = validateForm();
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setSubmitting(true);
    try {
      const response = await submitPublicRFQ({
        buyerName: buyerName.trim(),
        buyerEmail: buyerEmail.trim(),
        targetQuantity: Number(targetQuantity),
        nodeId: formulation.nodeId,
      });
      setConfirmation(response);
    } catch (err) {
      if (err.fieldErrors) {
        setFieldErrors(err.fieldErrors);
      }
      setSubmitError(
        err.message ||
          'Unable to submit your quotation request right now. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#080D18]/80 backdrop-blur-sm overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="rfq-modal-title"
    >
      <div className="relative w-full max-w-lg gradient-border-card shadow-elevated overflow-hidden my-auto">
        <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-[#5BAEE7]/20 bg-[#151F34]">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#35BDF2]">
              <ShieldCheck className="w-3.5 h-3.5" strokeWidth={2} />
              Direct B2B Quotation Request
            </span>
            <h2
              id="rfq-modal-title"
              className="mt-1 text-lg font-bold text-[#F7F9FC]"
            >
              Request Manufacturing Quote
            </h2>
            <p className="mt-0.5 text-xs text-[#A8B5C9]">
              {formulation.molecule} — {formulation.dosageForm} ({formulation.certification})
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="p-1.5 rounded-lg text-[#A8B5C9] hover:text-[#F7F9FC] hover:bg-[#22314B] transition-colors disabled:opacity-50"
            aria-label="Close quotation modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          {confirmation ? (
            <div className="space-y-5">
              <div className="p-4 rounded-lg bg-emerald-500/10 border border-emerald-400/35 flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <h3 className="text-sm font-semibold text-[#F7F9FC]">
                    Quotation Request Confirmed
                  </h3>
                  <p className="text-sm text-[#A8B5C9] leading-relaxed">
                    {confirmation.message}
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-lg bg-[#151F34] border border-[#5BAEE7]/25 space-y-2.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-[#A8B5C9]">RFQ Reference</span>
                  <span className="font-mono font-semibold text-[#35BDF2]">
                    {confirmation.rfqId}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#A8B5C9]">Masked Node ID</span>
                  <span className="font-mono font-semibold text-[#F7F9FC]">
                    {confirmation.nodeId}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#A8B5C9]">Target Quantity</span>
                  <span className="font-medium text-[#F7F9FC]">
                    {formatUnits(targetQuantity)}
                  </span>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-[#5BAEE7]/15">
                  <span className="text-[#A8B5C9]">Backend Routing</span>
                  <span className="font-medium text-[#C4A1FF]">
                    {confirmation.syncedToZoho
                      ? 'Zoho Creator (Live)'
                      : 'Local Prototype Store (Zoho Credentials Not Configured)'}
                  </span>
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={onClose}
                  className="btn-primary px-5 py-2.5 rounded-lg text-sm"
                >
                  Done
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <div>
                <label
                  htmlFor="rfq-node-id"
                  className="flex items-center justify-between text-xs font-medium text-[#A8B5C9] mb-1.5"
                >
                  <span>Masked Node ID</span>
                  <span className="inline-flex items-center gap-1 text-[11px] text-[#48C9E8]">
                    <Lock className="w-3 h-3" />
                    Auto-assigned &amp; Read-only
                  </span>
                </label>
                <input
                  id="rfq-node-id"
                  type="text"
                  value={formulation.nodeId}
                  readOnly
                  tabIndex={-1}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#151F34] border border-[#35BDF2]/40 text-sm font-mono font-semibold text-[#35BDF2] cursor-not-allowed select-all"
                />
              </div>

              <div>
                <label
                  htmlFor="rfq-buyer-name"
                  className="block text-xs font-medium text-[#A8B5C9] mb-1.5"
                >
                  Buyer Name <span className="text-[#DB4DDB]">*</span>
                </label>
                <input
                  id="rfq-buyer-name"
                  type="text"
                  value={buyerName}
                  onChange={(e) => {
                    setBuyerName(e.target.value);
                    if (fieldErrors.buyerName) {
                      setFieldErrors((prev) => ({ ...prev, buyerName: '' }));
                    }
                  }}
                  placeholder="Enter your full name"
                  className={`input-field w-full px-3.5 py-2.5 text-sm ${
                    fieldErrors.buyerName ? 'border-rose-400/70' : ''
                  }`}
                  autoComplete="name"
                  required
                />
                {fieldErrors.buyerName && (
                  <p className="mt-1.5 text-xs text-rose-300">{fieldErrors.buyerName}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="rfq-buyer-email"
                  className="block text-xs font-medium text-[#A8B5C9] mb-1.5"
                >
                  Email Address <span className="text-[#DB4DDB]">*</span>
                </label>
                <input
                  id="rfq-buyer-email"
                  type="email"
                  value={buyerEmail}
                  onChange={(e) => {
                    setBuyerEmail(e.target.value);
                    if (fieldErrors.buyerEmail) {
                      setFieldErrors((prev) => ({ ...prev, buyerEmail: '' }));
                    }
                  }}
                  placeholder="procurement@company.com"
                  className={`input-field w-full px-3.5 py-2.5 text-sm ${
                    fieldErrors.buyerEmail ? 'border-rose-400/70' : ''
                  }`}
                  autoComplete="email"
                  required
                />
                {fieldErrors.buyerEmail && (
                  <p className="mt-1.5 text-xs text-rose-300">{fieldErrors.buyerEmail}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="rfq-target-quantity"
                  className="flex items-center justify-between text-xs font-medium text-[#A8B5C9] mb-1.5"
                >
                  <span>
                    Target Quantity (units) <span className="text-[#DB4DDB]">*</span>
                  </span>
                  <span className="text-[11px] text-[#74849E]">
                    Declared MOQ: {formatUnits(formulation.moq)}
                  </span>
                </label>
                <input
                  id="rfq-target-quantity"
                  type="number"
                  min={1}
                  step={1}
                  value={targetQuantity}
                  onChange={(e) => {
                    setTargetQuantity(e.target.value);
                    if (fieldErrors.targetQuantity) {
                      setFieldErrors((prev) => ({ ...prev, targetQuantity: '' }));
                    }
                  }}
                  placeholder="Enter required batch quantity"
                  className={`input-field w-full px-3.5 py-2.5 text-sm ${
                    fieldErrors.targetQuantity ? 'border-rose-400/70' : ''
                  }`}
                  required
                />
                {fieldErrors.targetQuantity && (
                  <p className="mt-1.5 text-xs text-rose-300">
                    {fieldErrors.targetQuantity}
                  </p>
                )}
              </div>

              {submitError && (
                <div className="flex items-start gap-2.5 p-3.5 rounded-lg bg-rose-500/15 border border-rose-400/35 text-xs text-rose-200">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{submitError}</span>
                </div>
              )}

              <div className="pt-2 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={submitting}
                  className="btn-secondary px-4 py-2.5 rounded-lg text-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-primary inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg text-sm"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Submitting RFQ...
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" strokeWidth={2} />
                      Submit Quotation Request
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
