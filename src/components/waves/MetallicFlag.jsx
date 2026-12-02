import { useEffect, useId, useState } from 'react';
import './MetallicFlag.css';

/**
 * JollyRx Signature Animated Metallic Flag Fabric
 *
 * Renders a continuous, three-dimensional-looking sheet of polished platinum
 * fabric suspended in gentle horizontal airflow:
 *  - Smooth Bézier fabric deformation via native SMIL path interpolation
 *    (left anchor stable, central fold rising/falling, right edge trailing)
 *  - Multi-layered platinum gradients, inner fold shadow, overlapping chrome crest
 *  - Travelling metallic light sweep clipped strictly to the fabric silhouette
 *  - Thin crimson illuminated edge (#A80F20 / #D52C40) with gliding highlight
 *  - Respects prefers-reduced-motion and never blocks text or interactions
 */

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(mq.matches);
    const handler = (e) => setReduced(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  return reduced;
}

// Hero continuous fabric sheet keyframes (left anchored around x=45, central crest rises/falls, right edge trails)
const HERO_BASE_SHEET_A =
  'M 45 232 C 185 218, 290 132, 465 112 C 635 92, 745 198, 925 182 C 1065 170, 1155 104, 1270 86 L 1270 214 C 1150 238, 1055 292, 905 288 C 735 284, 620 198, 455 218 C 295 238, 185 274, 45 258 Z';
const HERO_BASE_SHEET_B =
  'M 45 234 C 185 214, 295 148, 470 128 C 640 108, 750 176, 930 162 C 1070 150, 1158 122, 1270 104 L 1270 232 C 1152 254, 1058 274, 910 270 C 740 266, 625 214, 460 232 C 298 248, 185 272, 45 258 Z';

// Under-fold shadow tucked beneath the elevated central crest
const HERO_UNDERFOLD_A =
  'M 215 198 C 335 162, 430 142, 565 156 C 690 170, 775 234, 915 232 C 1030 230, 1130 176, 1270 152 L 1270 214 C 1150 238, 1055 292, 905 288 C 735 284, 620 198, 455 218 C 345 232, 270 248, 215 198 Z';
const HERO_UNDERFOLD_B =
  'M 215 202 C 338 174, 435 156, 570 170 C 695 182, 780 216, 920 214 C 1034 212, 1134 190, 1270 168 L 1270 232 C 1152 254, 1058 274, 910 270 C 740 266, 625 214, 460 232 C 348 244, 272 250, 215 202 Z';

// Overlapping elevated chrome crest fold catching bright specular light
const HERO_CREST_A =
  'M 165 206 C 285 158, 385 104, 535 106 C 670 108, 765 184, 920 178 C 1045 173, 1145 118, 1270 96 L 1270 144 C 1145 166, 1040 218, 910 216 C 755 214, 660 150, 525 152 C 385 154, 285 194, 165 224 Z';
const HERO_CREST_B =
  'M 165 208 C 288 168, 390 120, 540 122 C 675 124, 770 166, 925 160 C 1050 155, 1148 134, 1270 112 L 1270 162 C 1148 184, 1042 200, 914 198 C 760 196, 665 166, 530 168 C 390 170, 288 200, 165 224 Z';

// Thin bright top chrome rim contour
const HERO_TOP_RIM_A =
  'M 45 232 C 185 218, 290 132, 465 112 C 635 92, 745 198, 925 182 C 1065 170, 1155 104, 1270 86';
const HERO_TOP_RIM_B =
  'M 45 234 C 185 214, 295 148, 470 128 C 640 108, 750 176, 930 162 C 1070 150, 1158 122, 1270 104';

// Signature crimson illuminated edge following lower/inner fabric contour
const HERO_CRIMSON_EDGE_A =
  'M 215 244 C 345 232, 455 218, 605 232 C 745 246, 825 288, 945 284 C 1065 280, 1158 236, 1270 214';
const HERO_CRIMSON_EDGE_B =
  'M 215 246 C 348 242, 460 232, 610 244 C 750 256, 830 270, 950 266 C 1068 262, 1160 252, 1270 232';

// Secondary wider, flatter horizontal metallic fabric for lower homepage
const SEC_BASE_A =
  'M 10 118 C 210 102, 390 62, 610 74 C 825 86, 970 128, 1160 98 C 1255 83, 1325 66, 1410 52 L 1410 112 C 1320 128, 1245 148, 1145 154 C 955 166, 815 128, 605 122 C 395 116, 215 142, 10 134 Z';
const SEC_BASE_B =
  'M 10 118 C 212 108, 395 76, 615 86 C 830 96, 975 114, 1165 86 C 1258 72, 1328 78, 1410 64 L 1410 124 C 1322 138, 1248 134, 1150 140 C 960 152, 820 140, 610 132 C 398 124, 215 140, 10 134 Z';

const SEC_FOLD_A =
  'M 240 94 C 420 72, 560 72, 745 94 C 900 112, 1030 132, 1175 108 C 1265 94, 1335 78, 1410 64 L 1410 92 C 1330 108, 1260 126, 1165 134 C 1020 146, 890 124, 735 110 C 555 94, 420 98, 240 112 Z';
const SEC_FOLD_B =
  'M 240 98 C 424 84, 565 84, 750 104 C 905 120, 1035 120, 1180 96 C 1268 82, 1338 88, 1410 76 L 1410 104 C 1332 118, 1262 114, 1170 122 C 1024 134, 895 134, 740 120 C 560 104, 424 106, 240 114 Z';

const SEC_CRIMSON_A =
  'M 320 124 C 485 118, 635 122, 815 138 C 965 152, 1065 158, 1175 150 C 1268 143, 1338 126, 1410 112';
const SEC_CRIMSON_B =
  'M 320 126 C 488 126, 640 132, 820 146 C 970 156, 1070 144, 1180 136 C 1272 130, 1340 136, 1410 124';

export function MetallicFlag({ variant = 'hero' }) {
  const uid = useId().replace(/:/g, '');
  const reducedMotion = usePrefersReducedMotion();

  if (variant === 'secondary') {
    return (
      <div
        className="metallic-flag-root metallic-flag-secondary"
        aria-hidden="true"
      >
        <svg
          className="metallic-flag-svg"
          viewBox="0 0 1400 180"
          fill="none"
          preserveAspectRatio="xMaxYMid slice"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id={`${uid}-sec-base`} x1="40" y1="60" x2="1380" y2="140" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
              <stop offset="14%" stopColor="#F0F1F3" stopOpacity="0.88" />
              <stop offset="36%" stopColor="#FFFFFF" stopOpacity="0.96" />
              <stop offset="56%" stopColor="#D5D8DD" stopOpacity="0.92" />
              <stop offset="76%" stopColor="#AEB4BC" stopOpacity="0.82" />
              <stop offset="92%" stopColor="#F8F9FA" stopOpacity="0.92" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.6" />
            </linearGradient>

            <linearGradient id={`${uid}-sec-fold`} x1="240" y1="70" x2="1380" y2="120" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
              <stop offset="28%" stopColor="#FFFFFF" stopOpacity="0.85" />
              <stop offset="55%" stopColor="#D5D8DD" stopOpacity="0.72" />
              <stop offset="80%" stopColor="#AEB4BC" stopOpacity="0.58" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.7" />
            </linearGradient>

            <linearGradient id={`${uid}-sec-sheen`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
              <stop offset="48%" stopColor="#FFFFFF" stopOpacity="0.88" />
              <stop offset="65%" stopColor="#F0F1F3" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
            </linearGradient>

            <linearGradient id={`${uid}-sec-crimson`} x1="320" y1="120" x2="1400" y2="120" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#A80F20" stopOpacity="0" />
              <stop offset="22%" stopColor="#A80F20" stopOpacity="0.45" />
              <stop offset="62%" stopColor="#D52C40" stopOpacity="0.65" />
              <stop offset="92%" stopColor="#A80F20" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#A80F20" stopOpacity="0" />
            </linearGradient>

            <clipPath id={`${uid}-sec-clip`}>
              <path d={SEC_BASE_A}>
                {!reducedMotion && (
                  <animate
                    attributeName="d"
                    dur="20s"
                    repeatCount="indefinite"
                    calcMode="spline"
                    keyTimes="0;0.5;1"
                    keySplines="0.45 0.05 0.55 0.95; 0.45 0.05 0.55 0.95"
                    values={`${SEC_BASE_A};${SEC_BASE_B};${SEC_BASE_A}`}
                  />
                )}
              </path>
            </clipPath>
          </defs>

          {/* Base horizontal platinum fabric */}
          <path d={SEC_BASE_A} fill={`url(#${uid}-sec-base)`}>
            {!reducedMotion && (
              <animate
                attributeName="d"
                dur="20s"
                repeatCount="indefinite"
                calcMode="spline"
                keyTimes="0;0.5;1"
                keySplines="0.45 0.05 0.55 0.95; 0.45 0.05 0.55 0.95"
                values={`${SEC_BASE_A};${SEC_BASE_B};${SEC_BASE_A}`}
              />
            )}
          </path>

          {/* Overlapping specular chrome crest */}
          <g className="metallic-flag-mobile-hide">
            <path d={SEC_FOLD_A} fill={`url(#${uid}-sec-fold)`}>
              {!reducedMotion && (
                <animate
                  attributeName="d"
                  dur="20s"
                  repeatCount="indefinite"
                  calcMode="spline"
                  keyTimes="0;0.5;1"
                  keySplines="0.45 0.05 0.55 0.95; 0.45 0.05 0.55 0.95"
                  values={`${SEC_FOLD_A};${SEC_FOLD_B};${SEC_FOLD_A}`}
                />
              )}
            </path>
          </g>

          {/* Travelling metallic light sweep clipped to the fabric sheet */}
          <g clipPath={`url(#${uid}-sec-clip)`}>
            <polygon
              points="0,0 240,0 160,180 -80,180"
              fill={`url(#${uid}-sec-sheen)`}
              className="metallic-flag-sheen-band-secondary"
            />
          </g>

          {/* Subtle crimson bottom contour + travelling red highlight */}
          <path
            d={SEC_CRIMSON_A}
            stroke={`url(#${uid}-sec-crimson)`}
            strokeWidth="1.25"
            strokeLinecap="round"
          >
            {!reducedMotion && (
              <animate
                attributeName="d"
                dur="20s"
                repeatCount="indefinite"
                calcMode="spline"
                keyTimes="0;0.5;1"
                keySplines="0.45 0.05 0.55 0.95; 0.45 0.05 0.55 0.95"
                values={`${SEC_CRIMSON_A};${SEC_CRIMSON_B};${SEC_CRIMSON_A}`}
              />
            )}
          </path>

          <path
            d={SEC_CRIMSON_A}
            stroke="#D52C40"
            strokeWidth="1.6"
            strokeLinecap="round"
            className="metallic-flag-crimson-glint-secondary"
          >
            {!reducedMotion && (
              <animate
                attributeName="d"
                dur="20s"
                repeatCount="indefinite"
                calcMode="spline"
                keyTimes="0;0.5;1"
                keySplines="0.45 0.05 0.55 0.95; 0.45 0.05 0.55 0.95"
                values={`${SEC_CRIMSON_A};${SEC_CRIMSON_B};${SEC_CRIMSON_A}`}
              />
            )}
          </path>
        </svg>
      </div>
    );
  }

  return (
    <div
      className="metallic-flag-root metallic-flag-hero"
      aria-hidden="true"
    >
      <svg
        className="metallic-flag-svg"
        viewBox="0 0 1260 360"
        fill="none"
        preserveAspectRatio="xMaxYMid slice"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          {/* Soft ambient air-shadow beneath the floating metallic fabric */}
          <linearGradient id={`${uid}-ambient-shadow`} x1="220" y1="220" x2="1200" y2="270" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#9299A3" stopOpacity="0" />
            <stop offset="30%" stopColor="#9299A3" stopOpacity="0.16" />
            <stop offset="65%" stopColor="#AEB4BC" stopOpacity="0.12" />
            <stop offset="100%" stopColor="#9299A3" stopOpacity="0" />
          </linearGradient>

          {/* Base polished platinum fabric gradient */}
          <linearGradient id={`${uid}-base-platinum`} x1="60" y1="220" x2="1240" y2="110" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
            <stop offset="12%" stopColor="#ECEEF1" stopOpacity="0.95" />
            <stop offset="28%" stopColor="#FFFFFF" stopOpacity="0.98" />
            <stop offset="46%" stopColor="#D5D8DD" stopOpacity="0.96" />
            <stop offset="64%" stopColor="#AEB4BC" stopOpacity="0.92" />
            <stop offset="82%" stopColor="#F4F5F6" stopOpacity="0.96" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.88" />
          </linearGradient>

          {/* Deeper brushed chrome inner-fold shadow gradient */}
          <linearGradient id={`${uid}-underfold`} x1="220" y1="150" x2="1220" y2="275" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#D5D8DD" stopOpacity="0" />
            <stop offset="24%" stopColor="#AEB4BC" stopOpacity="0.62" />
            <stop offset="52%" stopColor="#9299A3" stopOpacity="0.52" />
            <stop offset="76%" stopColor="#C8CDD3" stopOpacity="0.58" />
            <stop offset="100%" stopColor="#AEB4BC" stopOpacity="0.35" />
          </linearGradient>

          {/* Overlapping bright chrome crest fold */}
          <linearGradient id={`${uid}-crest`} x1="180" y1="110" x2="1250" y2="180" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
            <stop offset="20%" stopColor="#FFFFFF" stopOpacity="0.92" />
            <stop offset="42%" stopColor="#F0F1F3" stopOpacity="0.82" />
            <stop offset="65%" stopColor="#D5D8DD" stopOpacity="0.76" />
            <stop offset="86%" stopColor="#FFFFFF" stopOpacity="0.94" />
            <stop offset="100%" stopColor="#F8F9FA" stopOpacity="0.7" />
          </linearGradient>

          {/* Broad soft white specular reflection on central elevated fold */}
          <radialGradient id={`${uid}-specular-glow`} cx="46%" cy="42%" r="36%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.9" />
            <stop offset="55%" stopColor="#F8F9FA" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </radialGradient>

          {/* Thin bright chrome top rim stroke */}
          <linearGradient id={`${uid}-top-rim`} x1="45" y1="230" x2="1260" y2="85" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
            <stop offset="22%" stopColor="#FFFFFF" stopOpacity="0.95" />
            <stop offset="50%" stopColor="#D5D8DD" stopOpacity="0.9" />
            <stop offset="78%" stopColor="#FFFFFF" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#C8CDD3" stopOpacity="0.6" />
          </linearGradient>

          {/* Travelling metallic light sweep band */}
          <linearGradient id={`${uid}-light-sweep`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
            <stop offset="42%" stopColor="#FFFFFF" stopOpacity="0.92" />
            <stop offset="58%" stopColor="#F0F1F3" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </linearGradient>

          {/* Signature crimson edge contour */}
          <linearGradient id={`${uid}-crimson-contour`} x1="215" y1="240" x2="1265" y2="215" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#A80F20" stopOpacity="0" />
            <stop offset="18%" stopColor="#A80F20" stopOpacity="0.62" />
            <stop offset="54%" stopColor="#D52C40" stopOpacity="0.88" />
            <stop offset="86%" stopColor="#A80F20" stopOpacity="0.72" />
            <stop offset="100%" stopColor="#A80F20" stopOpacity="0.25" />
          </linearGradient>

          {/* Clip path synchronized with the deforming base fabric sheet */}
          <clipPath id={`${uid}-fabric-clip`}>
            <path d={HERO_BASE_SHEET_A}>
              {!reducedMotion && (
                <animate
                  attributeName="d"
                  dur="16s"
                  repeatCount="indefinite"
                  calcMode="spline"
                  keyTimes="0;0.5;1"
                  keySplines="0.45 0.05 0.55 0.95; 0.45 0.05 0.55 0.95"
                  values={`${HERO_BASE_SHEET_A};${HERO_BASE_SHEET_B};${HERO_BASE_SHEET_A}`}
                />
              )}
            </path>
          </clipPath>
        </defs>

        {/* 0. Soft Ambient Lift Shadow beneath the floating platinum sheet */}
        <path
          d="M 180 264 C 330 248, 465 232, 625 252 C 765 270, 860 314, 980 306 C 1095 298, 1180 256, 1270 236 L 1270 254 C 1180 274, 1090 318, 975 324 C 852 330, 755 288, 618 270 C 460 250, 325 264, 180 272 Z"
          fill={`url(#${uid}-ambient-shadow)`}
          className="metallic-flag-mobile-hide"
        />

        {/* 1. Base Continuous Polished Platinum Sheet */}
        <path d={HERO_BASE_SHEET_A} fill={`url(#${uid}-base-platinum)`}>
          {!reducedMotion && (
            <animate
              attributeName="d"
              dur="16s"
              repeatCount="indefinite"
              calcMode="spline"
              keyTimes="0;0.5;1"
              keySplines="0.45 0.05 0.55 0.95; 0.45 0.05 0.55 0.95"
              values={`${HERO_BASE_SHEET_A};${HERO_BASE_SHEET_B};${HERO_BASE_SHEET_A}`}
            />
          )}
        </path>

        {/* 2. Inner Shadow / Under-Fold Layer for 3D Cloth Depth */}
        <g className="metallic-flag-fold-layer metallic-flag-tablet-simplify">
          <path d={HERO_UNDERFOLD_A} fill={`url(#${uid}-underfold)`}>
            {!reducedMotion && (
              <animate
                attributeName="d"
                dur="16s"
                repeatCount="indefinite"
                calcMode="spline"
                keyTimes="0;0.5;1"
                keySplines="0.45 0.05 0.55 0.95; 0.45 0.05 0.55 0.95"
                values={`${HERO_UNDERFOLD_A};${HERO_UNDERFOLD_B};${HERO_UNDERFOLD_A}`}
              />
            )}
          </path>
        </g>

        {/* 3. Secondary Overlapping Bright Chrome Crest Fold */}
        <g className="metallic-flag-crest-layer metallic-flag-mobile-hide">
          <path d={HERO_CREST_A} fill={`url(#${uid}-crest)`}>
            {!reducedMotion && (
              <animate
                attributeName="d"
                dur="16s"
                repeatCount="indefinite"
                calcMode="spline"
                keyTimes="0;0.5;1"
                keySplines="0.45 0.05 0.55 0.95; 0.45 0.05 0.55 0.95"
                values={`${HERO_CREST_A};${HERO_CREST_B};${HERO_CREST_A}`}
              />
            )}
          </path>
        </g>

        {/* 4. Soft Specular Reflection & Travelling Metallic Light Sweep (Clipped to Sheet) */}
        <g clipPath={`url(#${uid}-fabric-clip)`}>
          <ellipse
            cx="540"
            cy="155"
            rx="310"
            ry="88"
            fill={`url(#${uid}-specular-glow)`}
          />
          <polygon
            points="0,0 260,0 135,360 -125,360"
            fill={`url(#${uid}-light-sweep)`}
            className="metallic-flag-sheen-band"
          />
        </g>

        {/* 5. Crisp Bright Chrome Top Rim Contour */}
        <path
          d={HERO_TOP_RIM_A}
          stroke={`url(#${uid}-top-rim)`}
          strokeWidth="1.35"
          strokeLinecap="round"
        >
          {!reducedMotion && (
            <animate
              attributeName="d"
              dur="16s"
              repeatCount="indefinite"
              calcMode="spline"
              keyTimes="0;0.5;1"
              keySplines="0.45 0.05 0.55 0.95; 0.45 0.05 0.55 0.95"
              values={`${HERO_TOP_RIM_A};${HERO_TOP_RIM_B};${HERO_TOP_RIM_A}`}
            />
          )}
        </path>

        {/* 6. Signature Crimson Edge: Soft Red Reflection + Crisp Contour + Gliding Highlight */}
        <path
          d={HERO_CRIMSON_EDGE_A}
          stroke="rgba(213, 44, 64, 0.35)"
          strokeWidth="4"
          strokeLinecap="round"
        >
          {!reducedMotion && (
            <animate
              attributeName="d"
              dur="16s"
              repeatCount="indefinite"
              calcMode="spline"
              keyTimes="0;0.5;1"
              keySplines="0.45 0.05 0.55 0.95; 0.45 0.05 0.55 0.95"
              values={`${HERO_CRIMSON_EDGE_A};${HERO_CRIMSON_EDGE_B};${HERO_CRIMSON_EDGE_A}`}
            />
          )}
        </path>

        <path
          d={HERO_CRIMSON_EDGE_A}
          stroke={`url(#${uid}-crimson-contour)`}
          strokeWidth="1.5"
          strokeLinecap="round"
        >
          {!reducedMotion && (
            <animate
              attributeName="d"
              dur="16s"
              repeatCount="indefinite"
              calcMode="spline"
              keyTimes="0;0.5;1"
              keySplines="0.45 0.05 0.55 0.95; 0.45 0.05 0.55 0.95"
              values={`${HERO_CRIMSON_EDGE_A};${HERO_CRIMSON_EDGE_B};${HERO_CRIMSON_EDGE_A}`}
            />
          )}
        </path>

        <path
          d={HERO_CRIMSON_EDGE_A}
          stroke="#D52C40"
          strokeWidth="2"
          strokeLinecap="round"
          className="metallic-flag-crimson-glint"
        >
          {!reducedMotion && (
            <animate
              attributeName="d"
              dur="16s"
              repeatCount="indefinite"
              calcMode="spline"
              keyTimes="0;0.5;1"
              keySplines="0.45 0.05 0.55 0.95; 0.45 0.05 0.55 0.95"
              values={`${HERO_CRIMSON_EDGE_A};${HERO_CRIMSON_EDGE_B};${HERO_CRIMSON_EDGE_A}`}
            />
          )}
        </path>
      </svg>
    </div>
  );
}
