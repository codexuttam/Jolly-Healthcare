import { Link } from 'react-router-dom';

export function BrandWordmark({ to = '/', inlineSubtitle = false, compact = false }) {
  const content = inlineSubtitle ? (
    <div className="inline-flex items-center gap-3.5 select-none">
      <span className="font-semibold tracking-[0.14em] text-xl leading-none">
        <span className="text-[#171B22]">JOLLY</span>
        <span className="text-[#B51226]">RX</span>
      </span>
      <span className="hidden sm:block w-px h-7 bg-[#D5D8DD]" aria-hidden="true" />
      <span className="hidden sm:flex flex-col text-[10px] font-medium tracking-[0.14em] text-[#656D78] leading-[1.35]">
        <span>B2B PHARMA CDMO</span>
        <span>&amp; MASKED ARCHITECTURE</span>
      </span>
    </div>
  ) : (
    <div className="inline-flex flex-col leading-none select-none">
      <span
        className={`font-semibold tracking-[0.14em] ${
          compact ? 'text-lg' : 'text-xl'
        }`}
      >
        <span className="text-[#171B22]">JOLLY</span>
        <span className="text-[#B51226]">RX</span>
      </span>
      {!compact && (
        <span className="mt-1.5 text-[10px] font-medium tracking-[0.14em] text-[#656D78]">
          B2B PHARMA CDMO &amp; MASKED ARCHITECTURE
        </span>
      )}
    </div>
  );

  if (!to) return content;
  return (
    <Link
      to={to}
      className="focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B51226] rounded"
    >
      {content}
    </Link>
  );
}
