import { useEffect, useRef } from 'react';

/**
 * Brushed Chrome Hero Architecture
 * Positioned strictly in the hero upper-right and lower-right quadrants so
 * metallic ribbons never pass behind primary left-column typography.
 */

export function HeroMetallicWaves() {
  const upperLayerRef = useRef(null);
  const lowerLayerRef = useRef(null);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return undefined;

    let rafId = 0;
    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        const y = Math.min(window.scrollY || 0, 800);
        if (upperLayerRef.current) {
          upperLayerRef.current.style.transform = `translate3d(0, ${y * 0.032}px, 0)`;
        }
        if (lowerLayerRef.current) {
          lowerLayerRef.current.style.transform = `translate3d(0, ${y * -0.02}px, 0)`;
        }
        rafId = 0;
      });
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div
      className="pointer-events-none select-none absolute inset-0 overflow-hidden"
      aria-hidden="true"
    >
      {/* Upper-Right Brushed Chrome Ribbon System */}
      <div ref={upperLayerRef} className="absolute inset-0 will-change-transform">
        <svg
          className="w-full h-full chrome-layer-a"
          viewBox="0 0 1440 720"
          fill="none"
          preserveAspectRatio="xMaxYMid slice"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id="chromeRibbonA" x1="680" y1="20" x2="1440" y2="460" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
              <stop offset="20%" stopColor="#E8EAED" stopOpacity="0.85" />
              <stop offset="48%" stopColor="#AEB4BC" stopOpacity="0.95" />
              <stop offset="72%" stopColor="#D5D8DD" stopOpacity="0.9" />
              <stop offset="90%" stopColor="#AEB4BC" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
            </linearGradient>

            <linearGradient id="chromeRibbonB" x1="740" y1="0" x2="1440" y2="520" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
              <stop offset="28%" stopColor="#D5D8DD" stopOpacity="0.7" />
              <stop offset="58%" stopColor="#9FA6B0" stopOpacity="0.85" />
              <stop offset="84%" stopColor="#E8EAED" stopOpacity="0.75" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
            </linearGradient>

            <linearGradient id="chromeBandFill" x1="760" y1="40" x2="1440" y2="420" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
              <stop offset="40%" stopColor="#E8EAED" stopOpacity="0.48" />
              <stop offset="72%" stopColor="#D5D8DD" stopOpacity="0.26" />
              <stop offset="100%" stopColor="#F4F5F6" stopOpacity="0" />
            </linearGradient>

            <linearGradient id="platinumTravellingSheen" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
              <stop offset="45%" stopColor="#FFFFFF" stopOpacity="0.95" />
              <stop offset="65%" stopColor="#D5D8DD" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
            </linearGradient>

            <linearGradient id="deepCrimsonReflection" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#A80F20" stopOpacity="0" />
              <stop offset="50%" stopColor="#A80F20" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#A80F20" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Subtle brushed platinum surface band */}
          <path
            d="M720 -25 C860 120, 1015 80, 1175 190 C1295 272, 1385 230, 1495 145 L1495 205 C1380 295, 1280 335, 1150 245 C998 140, 845 178, 695 20 Z"
            fill="url(#chromeBandFill)"
          />

          {/* Layered asymmetrical brushed chrome strokes */}
          <path
            d="M710 -15 C855 128, 1012 88, 1172 198 C1292 280, 1382 238, 1495 152"
            stroke="url(#chromeRibbonA)"
            strokeWidth="1.9"
            strokeLinecap="round"
          />
          <path
            d="M750 -24 C892 112, 1044 74, 1200 182 C1316 262, 1402 222, 1508 138"
            stroke="url(#chromeRibbonB)"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
          <path
            d="M792 -32 C930 98, 1074 62, 1226 168 C1338 245, 1420 208, 1518 126"
            stroke="url(#chromeRibbonA)"
            strokeWidth="0.85"
            strokeOpacity="0.75"
            strokeLinecap="round"
          />
          <path
            d="M680 14 C828 156, 986 116, 1148 228 C1270 312, 1368 272, 1490 186"
            stroke="url(#chromeRibbonB)"
            strokeWidth="1.4"
            strokeOpacity="0.85"
            strokeLinecap="round"
          />
          <path
            d="M650 42 C800 184, 962 146, 1124 258 C1248 344, 1352 306, 1486 220"
            stroke="url(#chromeRibbonA)"
            strokeWidth="0.8"
            strokeOpacity="0.65"
            strokeLinecap="round"
          />

          {/* Travelling metallic highlight (Transparent -> White -> Platinum -> Transparent) */}
          <path
            d="M710 -15 C855 128, 1012 88, 1172 198 C1292 280, 1382 238, 1495 152"
            stroke="url(#platinumTravellingSheen)"
            strokeWidth="2.4"
            strokeLinecap="round"
            className="chrome-sheen-fast"
          />

          {/* Restrained deep crimson reflection gliding slowly */}
          <path
            d="M680 14 C828 156, 986 116, 1148 228 C1270 312, 1368 272, 1490 186"
            stroke="url(#deepCrimsonReflection)"
            strokeWidth="1.6"
            strokeLinecap="round"
            className="chrome-crimson-sweep"
          />
        </svg>
      </div>

      {/* Lower-Right Brushed Chrome Ribbon System (Hidden on small mobile for clarity) */}
      <div
        ref={lowerLayerRef}
        className="hidden md:block absolute inset-0 will-change-transform"
      >
        <svg
          className="w-full h-full chrome-layer-b"
          viewBox="0 0 1440 720"
          fill="none"
          preserveAspectRatio="xMaxYMid slice"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id="chromeLowerGrad" x1="640" y1="620" x2="1460" y2="390" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
              <stop offset="22%" stopColor="#D5D8DD" stopOpacity="0.75" />
              <stop offset="56%" stopColor="#AEB4BC" stopOpacity="0.9" />
              <stop offset="84%" stopColor="#E8EAED" stopOpacity="0.75" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
            </linearGradient>

            <linearGradient id="crimsonLowerRefl" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#B51226" stopOpacity="0" />
              <stop offset="50%" stopColor="#B51226" stopOpacity="0.48" />
              <stop offset="100%" stopColor="#B51226" stopOpacity="0" />
            </linearGradient>
          </defs>

          <path
            d="M640 610 C820 520, 995 620, 1190 520 C1315 456, 1395 478, 1490 405"
            stroke="url(#chromeLowerGrad)"
            strokeWidth="1.65"
            strokeLinecap="round"
          />
          <path
            d="M675 636 C850 546, 1020 644, 1212 544 C1335 480, 1412 500, 1502 430"
            stroke="url(#chromeLowerGrad)"
            strokeWidth="1.05"
            strokeOpacity="0.72"
            strokeLinecap="round"
          />
          <path
            d="M710 660 C880 572, 1045 668, 1235 568 C1352 505, 1425 524, 1512 456"
            stroke="url(#chromeLowerGrad)"
            strokeWidth="0.75"
            strokeOpacity="0.52"
            strokeLinecap="round"
          />

          <path
            d="M640 610 C820 520, 995 620, 1190 520 C1315 456, 1395 478, 1490 405"
            stroke="#FFFFFF"
            strokeOpacity="0.88"
            strokeWidth="2"
            strokeLinecap="round"
            className="chrome-sheen-slow"
          />
          <path
            d="M675 636 C850 546, 1020 644, 1212 544 C1335 480, 1412 500, 1502 430"
            stroke="url(#crimsonLowerRefl)"
            strokeWidth="1.4"
            strokeLinecap="round"
            className="chrome-crimson-sweep-slow"
          />
        </svg>
      </div>
    </div>
  );
}
