import { Link } from 'react-router-dom';

export function BrandWordmark({ to = '/', compact = false }) {
  const content = (
    <div className="inline-flex flex-col leading-none select-none">
      <span
        className={`font-extrabold tracking-[0.14em] ${
          compact ? 'text-lg' : 'text-xl'
        }`}
      >
        <span className="text-[#F7F9FC]">JOLLY</span>
        <span className="text-[#35BDF2]">RX</span>
      </span>
      {!compact && (
        <span className="mt-1 text-[10px] font-medium tracking-[0.16em] text-[#A8B5C9]">
          B2B PHARMA CDMO &amp; MASKED ARCHITECTURE
        </span>
      )}
    </div>
  );

  if (!to) return content;
  return (
    <Link to={to} className="focus:outline-none focus-visible:ring-2 focus-visible:ring-[#35BDF2] rounded">
      {content}
    </Link>
  );
}
