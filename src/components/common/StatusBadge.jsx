import { Lock, Globe } from 'lucide-react';

const STATUS_STYLES = {
  New: 'bg-[#35BDF2]/15 text-[#35BDF2] border-[#35BDF2]/35',
  'Under Review': 'bg-[#A16CF2]/15 text-[#C4A1FF] border-[#A16CF2]/35',
  Contacted: 'bg-[#48C9E8]/15 text-[#48C9E8] border-[#48C9E8]/35',
  Closed: 'bg-[#22314B] text-[#A8B5C9] border-[#5BAEE7]/25',
  Published: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/35',
  Draft: 'bg-amber-500/15 text-amber-300 border-amber-400/35',
  Unpublished: 'bg-[#22314B] text-[#A8B5C9] border-[#5BAEE7]/25',
  'local-demo': 'bg-[#A16CF2]/15 text-[#C4A1FF] border-[#A16CF2]/35',
  'zoho-live': 'bg-emerald-500/15 text-emerald-300 border-emerald-400/35',
};

export function StatusBadge({ status, label }) {
  const style =
    STATUS_STYLES[status] || 'bg-[#22314B] text-[#A8B5C9] border-[#5BAEE7]/25';

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium border ${style}`}
    >
      {label || status}
    </span>
  );
}

export function FieldVisibilityBadge({ visibility = 'public' }) {
  if (visibility === 'confidential') {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium bg-[#DB4DDB]/15 text-[#F09BF0] border border-[#DB4DDB]/35">
        <Lock className="w-3 h-3" strokeWidth={2} />
        Confidential
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium bg-[#35BDF2]/15 text-[#48C9E8] border border-[#35BDF2]/35">
      <Globe className="w-3 h-3" strokeWidth={2} />
      Public Field
    </span>
  );
}
