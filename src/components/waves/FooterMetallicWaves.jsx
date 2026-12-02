/**
 * Subtle Architectural Brushed Chrome Background for the Footer.
 * Hidden on small mobile screens to keep footer copy clean and uncluttered.
 */

export function FooterMetallicWaves() {
  return (
    <div
      className="hidden md:block pointer-events-none select-none absolute inset-0 overflow-hidden"
      aria-hidden="true"
    >
      <svg
        className="w-full h-full chrome-layer-a"
        viewBox="0 0 1440 320"
        fill="none"
        preserveAspectRatio="xMaxYMax slice"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="footerChromeGrad" x1="760" y1="290" x2="1460" y2="40" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
            <stop offset="30%" stopColor="#E8EAED" stopOpacity="0.7" />
            <stop offset="65%" stopColor="#C8CDD3" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </linearGradient>
        </defs>

        <path
          d="M740 300 C940 220, 1110 260, 1290 150 C1375 98, 1430 82, 1495 45"
          stroke="url(#footerChromeGrad)"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        <path
          d="M790 318 C980 242, 1145 278, 1320 172 C1398 124, 1445 108, 1505 74"
          stroke="url(#footerChromeGrad)"
          strokeWidth="0.9"
          strokeOpacity="0.65"
          strokeLinecap="round"
        />
        <path
          d="M740 300 C940 220, 1110 260, 1290 150 C1375 98, 1430 82, 1495 45"
          stroke="#FFFFFF"
          strokeOpacity="0.85"
          strokeWidth="1.8"
          strokeLinecap="round"
          className="chrome-sheen-slow"
        />
      </svg>
    </div>
  );
}
