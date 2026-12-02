/**
 * Architectural Section Divider — Asymmetrical Brushed Platinum Curve
 * Connects major homepage sections with restraint and precision.
 */

export function SectionMetallicWaves({ flipped = false }) {
  return (
    <div
      className={`pointer-events-none select-none absolute inset-x-0 ${
        flipped ? 'bottom-0' : 'top-0'
      } h-32 overflow-hidden`}
      aria-hidden="true"
    >
      <svg
        className={`w-full h-full chrome-layer-b ${flipped ? 'scale-y-[-1]' : ''}`}
        viewBox="0 0 1440 160"
        fill="none"
        preserveAspectRatio="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="dividerPlatinum" x1="0" y1="0" x2="1440" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
            <stop offset="18%" stopColor="#D5D8DD" stopOpacity="0.7" />
            <stop offset="52%" stopColor="#AEB4BC" stopOpacity="0.85" />
            <stop offset="82%" stopColor="#D5D8DD" stopOpacity="0.7" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </linearGradient>

          <linearGradient id="dividerCrimson" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#A80F20" stopOpacity="0" />
            <stop offset="50%" stopColor="#A80F20" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#A80F20" stopOpacity="0" />
          </linearGradient>
        </defs>

        <path
          d="M-40 98 C290 28, 560 132, 910 74 C1150 34, 1320 88, 1480 44"
          stroke="url(#dividerPlatinum)"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        <path
          d="M-20 116 C310 46, 580 148, 930 92 C1170 52, 1335 104, 1495 62"
          stroke="url(#dividerPlatinum)"
          strokeWidth="0.9"
          strokeOpacity="0.65"
          strokeLinecap="round"
        />

        <path
          d="M-40 98 C290 28, 560 132, 910 74 C1150 34, 1320 88, 1480 44"
          stroke="#FFFFFF"
          strokeOpacity="0.9"
          strokeWidth="1.8"
          strokeLinecap="round"
          className="chrome-sheen-slow"
        />
        <path
          d="M-20 116 C310 46, 580 148, 930 92 C1170 52, 1335 104, 1495 62"
          stroke="url(#dividerCrimson)"
          strokeWidth="1.25"
          strokeLinecap="round"
          className="chrome-crimson-sweep-slow"
        />
      </svg>
    </div>
  );
}
