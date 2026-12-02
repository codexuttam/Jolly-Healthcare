import { Lock, Globe } from 'lucide-react';

const STATUS_STYLES = {
  New: 'bg-[#F8E9EB] text-[#A80F20] border-[#D52C40]/30',
  'Under Review': 'bg-[#E8EAED] text-[#171B22] border-[#C8CDD3]',
  Contacted: 'bg-[#F4F5F6] text-[#252A32] border-[#D5D8DD]',
  Closed: 'bg-[#FFFFFF] text-[#656D78] border-[#DDE0E4]',
  Published: 'bg-[#171B22] text-[#FFFFFF] border-[#171B22]',
  Draft: 'bg-[#E8EAED] text-[#656D78] border-[#C8CDD3]',
  Unpublished: 'bg-[#FFFFFF] text-[#656D78] border-[#DDE0E4]',
  'local-demo': 'bg-[#E8EAED] text-[#252A32] border-[#C8CDD3]',
  'zoho-live': 'bg-[#F8E9EB] text-[#A80F20] border-[#D52C40]/30',
};

export function StatusBadge({ status, label }) {
  const style =
    STATUS_STYLES[status] || 'bg-[#F4F5F6] text-[#656D78] border-[#DDE0E4]';

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded text-xs font-medium border ${style}`}
    >
      {label || status}
    </span>
  );
}

export function FieldVisibilityBadge({ visibility = 'public' }) {
  if (visibility === 'confidential') {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium bg-[#F8E9EB] text-[#A80F20] border border-[#D52C40]/30">
        <Lock className="w-3 h-3" strokeWidth={1.75} />
        Confidential
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium bg-[#F4F5F6] text-[#252A32] border border-[#C8CDD3]">
      <Globe className="w-3 h-3 text-[#656D78]" strokeWidth={1.75} />
      Public Field
    </span>
  );
}
