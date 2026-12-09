import React from 'react';
import { BVA_MARATHI_PHRASES } from '../../utils/marathiTypographyMath';

/**
 * Clean static BJP Vasai Virar Palghar regional identity background fallback displayed when
 * `prefers-reduced-motion` is enabled or WebGL is unavailable/context-lost.
 */
export const PerformanceFallback: React.FC = () => {
  return (
    <div
      data-testid="bva3d-reduced-fallback"
      aria-hidden="true"
      className="fixed inset-0 z-[1] pointer-events-none select-none overflow-hidden"
    >
      <svg
        viewBox="0 0 1440 900"
        fill="none"
        preserveAspectRatio="xMidYMid slice"
        className="w-full h-full opacity-55"
      >
        <defs>
          <radialGradient id="bjpSaffronGlow" cx="76%" cy="30%" r="36%">
            <stop offset="0%" stopColor="#FF6B00" stopOpacity="0.22" />
            <stop offset="55%" stopColor="#138808" stopOpacity="0.08" />
            <stop offset="100%" stopColor="#FAF9F5" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="bjpRibbonIdentity" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#FF6B00" stopOpacity="0" />
            <stop offset="35%" stopColor="#FF6B00" stopOpacity="0.24" />
            <stop offset="68%" stopColor="#138808" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#138808" stopOpacity="0" />
          </linearGradient>
        </defs>

        <rect width="1440" height="900" fill="url(#bjpSaffronGlow)" />

        <path
          d="M -60 660 C 260 440, 560 580, 920 350 C 1140 210, 1300 250, 1500 180"
          stroke="url(#bjpRibbonIdentity)"
          strokeWidth="22"
          strokeLinecap="round"
        />
        <path
          d="M -40 250 C 310 380, 680 190, 1020 430 C 1220 570, 1360 520, 1500 460"
          stroke="#138808"
          strokeOpacity="0.14"
          strokeWidth="10"
          strokeLinecap="round"
        />

        <circle
          cx="1090"
          cy="285"
          r="148"
          stroke="#FF6B00"
          strokeOpacity="0.24"
          strokeWidth="1.5"
          strokeDasharray="12 10"
        />
        <circle
          cx="1090"
          cy="285"
          r="192"
          stroke="#138808"
          strokeOpacity="0.2"
          strokeWidth="1.2"
        />

        <text
          x="720"
          y="150"
          textAnchor="middle"
          fill="#B44300"
          fillOpacity="0.12"
          fontSize="44"
          fontWeight="800"
          fontFamily="'Noto Sans Devanagari', 'Mukta', sans-serif"
        >
          {BVA_MARATHI_PHRASES.fullTheme}
        </text>
      </svg>
    </div>
  );
};
