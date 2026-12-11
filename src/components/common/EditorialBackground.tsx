import React, { useEffect, useState } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import { BjpRegionalBackdrop3D } from '../bjp3d/BjpRegionalBackdrop3D';

interface EditorialBackgroundProps {
  prefersReducedMotion?: boolean;
  isHomeRoute?: boolean;
}

/**
 * Site-Wide Continuous Motion + 3D Lotus + Frosted Palghar District Map Backdrop:
 * - Desktop (md+): Persistent Palghar 3D map (75%) + sculpted 3D lotus-petal flower + flowing lines.
 * - Mobile (< 768px): Homepage showcases the 4 background videos cleanly; all other website routes
 *   showcase the sculpted two-sided 3D moving official BJP Lotus logo in the background.
 */
export const EditorialBackground: React.FC<EditorialBackgroundProps> = ({
  prefersReducedMotion = false,
  isHomeRoute = false
}) => {
  const [isDesktop, setIsDesktop] = useState(false);
  const [isMdUp, setIsMdUp] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 768 : true
  );
  const { scrollYProgress } = useScroll();
  const mapTranslateY = useTransform(scrollYProgress, [0, 1], ['-3%', '5%']);
  const mapScale = useTransform(scrollYProgress, [0, 0.5, 1], [1.02, 1.06, 1.02]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mqLg = window.matchMedia('(min-width: 1024px)');
    const mqMd = window.matchMedia('(min-width: 768px)');
    const sync = () => {
      setIsDesktop(mqLg.matches);
      setIsMdUp(mqMd.matches);
    };
    sync();
    mqLg.addEventListener('change', sync);
    mqMd.addEventListener('change', sync);
    return () => {
      mqLg.removeEventListener('change', sync);
      mqMd.removeEventListener('change', sync);
    };
  }, []);

  const animateParallax = isDesktop && !prefersReducedMotion;
  const pauseLotusOnMobileHome = isHomeRoute && !isMdUp;

  return (
    <div
      aria-hidden="true"
      data-testid="continuous-palghar-glass-backdrop"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
    >
      {/* Layer 1: Warm architectural ivory base with delicate saffron & emerald atmospheric washes */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 68% 50% at 86% 8%, rgba(255, 153, 51, 0.12) 0%, transparent 66%), radial-gradient(ellipse 60% 48% at 10% 88%, rgba(18, 107, 69, 0.10) 0%, transparent 64%), radial-gradient(ellipse 52% 45% at 50% 45%, rgba(200, 166, 110, 0.09) 0%, transparent 72%), linear-gradient(180deg, #FAF9F6 0%, #FFFDF8 48%, #F4EFE6 100%)'
        }}
      />

      {/* Layer 2: Persistent Palghar 3D District Map (Desktop/Tablet md+ at 75% opacity alongside 3D moving BJP Lotus) */}
      <motion.div
        style={animateParallax ? { y: mapTranslateY, scale: mapScale } : undefined}
        className="hidden md:flex absolute inset-0 items-center justify-center will-change-transform"
      >
        <picture>
          <source srcSet="/images/artwork/palghar_3d_map.webp" type="image/webp" />
          <img
            src="/images/artwork/palghar_3d_map.png"
            alt=""
            data-testid="backdrop-palghar-map"
            loading="eager"
            decoding="async"
            className="w-[820px] sm:w-[980px] lg:w-[1160px] max-w-[96vw] max-h-[90vh] h-auto object-contain opacity-75 saturate-[1.04] contrast-[1.02] bjp-map-ambient-float drop-shadow-[0_18px_36px_rgba(21,25,29,0.10)]"
          />
        </picture>
      </motion.div>

      {/* Layer 3: Sculpted 3D Moving Official BJP Lotus Logo (Desktop alongside Palghar map + all mobile subpages; paused/hidden on mobile homepage where 4 videos run) */}
      <div
        data-testid="backdrop-lotus-layer"
        data-mobile-hidden={isHomeRoute ? 'true' : 'false'}
        className={
          isHomeRoute
            ? 'invisible opacity-0 md:visible md:opacity-100 transition-opacity duration-200'
            : 'visible opacity-100 transition-opacity duration-200'
        }
      >
        <BjpRegionalBackdrop3D
          prefersReducedMotion={prefersReducedMotion}
          paused={pauseLotusOnMobileHome}
        />
      </div>

      {/* Layer 4: Continuous Animated Flow-Type Wave Lines sweeping smoothly across the entire background */}
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        data-testid="backdrop-flow-lines"
        className="absolute inset-0 w-full h-full bjp-flow-wave-layer"
      >
        <defs>
          <linearGradient id="bjpFlowSaffronGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#FF9933" stopOpacity="0.18" />
            <stop offset="50%" stopColor="#E87722" stopOpacity="0.72" />
            <stop offset="100%" stopColor="#FF9933" stopOpacity="0.18" />
          </linearGradient>
          <linearGradient id="bjpFlowEmeraldGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#126B45" stopOpacity="0.15" />
            <stop offset="50%" stopColor="#126B45" stopOpacity="0.58" />
            <stop offset="100%" stopColor="#45B57D" stopOpacity="0.16" />
          </linearGradient>
          <linearGradient id="bjpFlowGoldGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#C8A66E" stopOpacity="0.18" />
            <stop offset="50%" stopColor="#D69C45" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#C8A66E" stopOpacity="0.18" />
          </linearGradient>
        </defs>

        {/* Continuous Base Guide Curves */}
        <g fill="none" stroke="#C8A66E" strokeWidth="1" strokeOpacity="0.24">
          <path d="M-100 175 C 240 95, 520 265, 880 185 S 1280 95, 1540 175" />
          <path d="M-80 395 C 310 315, 600 475, 960 380 S 1310 285, 1540 375" />
          <path d="M-100 660 C 260 570, 580 735, 930 645 S 1270 555, 1540 650" />
          <path d="M-80 815 C 300 745, 620 875, 980 790 S 1300 725, 1540 805" />
        </g>

        {/* Animated Flowing Luminous Ribbon Strokes */}
        <g fill="none" strokeLinecap="round">
          <path
            d="M-100 175 C 240 95, 520 265, 880 185 S 1280 95, 1540 175"
            stroke="url(#bjpFlowSaffronGrad)"
            strokeWidth="2.4"
            className="bjp-flow-line-saffron"
          />
          <path
            d="M-80 395 C 310 315, 600 475, 960 380 S 1310 285, 1540 375"
            stroke="url(#bjpFlowEmeraldGrad)"
            strokeWidth="2.1"
            className="bjp-flow-line-emerald"
          />
          <path
            d="M-100 660 C 260 570, 580 735, 930 645 S 1270 555, 1540 650"
            stroke="url(#bjpFlowSaffronGrad)"
            strokeWidth="2.2"
            className="bjp-flow-line-saffron"
          />
          <path
            d="M-80 815 C 300 745, 620 875, 980 790 S 1300 725, 1540 805"
            stroke="url(#bjpFlowGoldGrad)"
            strokeWidth="1.9"
            className="bjp-flow-line-gold"
          />
          <path
            d="M-90 525 C 290 455, 610 595, 960 510 S 1290 430, 1540 520"
            stroke="url(#bjpFlowGoldGrad)"
            strokeWidth="1.6"
            className="bjp-flow-line-emerald"
          />
        </g>

        {/* Subtle Flowing Concentric Regional Orbit Rings */}
        <g fill="none" strokeWidth="1.15">
          <circle
            cx="1190"
            cy="240"
            r="230"
            stroke="#FF9933"
            strokeOpacity="0.28"
            className="bjp-flow-line-gold"
          />
          <circle
            cx="1190"
            cy="240"
            r="310"
            stroke="#126B45"
            strokeOpacity="0.24"
            className="bjp-flow-line-emerald"
          />
          <circle
            cx="210"
            cy="730"
            r="205"
            stroke="#E87722"
            strokeOpacity="0.24"
            className="bjp-flow-line-saffron"
          />
        </g>
      </svg>
    </div>
  );
};
