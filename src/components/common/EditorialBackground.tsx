import React, { useEffect, useState } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import { BjpRegionalBackdrop3D } from '../bjp3d/BjpRegionalBackdrop3D';

interface EditorialBackgroundProps {
  prefersReducedMotion?: boolean;
}

/**
 * Site-Wide Continuous Motion + 3D Lotus + Frosted Palghar District Map Backdrop:
 * - Mounted globally in App.tsx so every route (Homepage, Leadership, Offices, Elections, etc.)
 *   inherits the unified animated 3D lotus-petal flower + Palghar topographic glass atmosphere.
 * - Software-WebGL safe (on-demand rendering on SwiftShader/llvmpipe; GPU parallax on desktop).
 */
export const EditorialBackground: React.FC<EditorialBackgroundProps> = ({
  prefersReducedMotion = false
}) => {
  const [isDesktop, setIsDesktop] = useState(false);
  const { scrollYProgress } = useScroll();
  const mapTranslateY = useTransform(scrollYProgress, [0, 1], ['-3%', '5%']);
  const mapScale = useTransform(scrollYProgress, [0, 0.5, 1], [1.02, 1.06, 1.02]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(min-width: 1024px)');
    const sync = () => setIsDesktop(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  const animateParallax = isDesktop && !prefersReducedMotion;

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

      {/* Layer 2: Persistent Palghar 3D District Map suspended continuously behind the frosted glass veil */}
      <motion.div
        style={animateParallax ? { y: mapTranslateY, scale: mapScale } : undefined}
        className="absolute inset-0 flex items-center justify-center will-change-transform"
      >
        <img
          src="/images/artwork/palghar_3d_map.png"
          alt=""
          loading="eager"
          decoding="async"
          className="w-[760px] sm:w-[920px] lg:w-[1120px] max-w-[130vw] h-auto object-contain opacity-[0.15] lg:opacity-[0.18] mix-blend-multiply saturate-[0.84] contrast-[0.96] blur-[2.2px]"
        />
      </motion.div>

      {/* Layer 3: Sculpted 3D Lotus-Petal & Topographic Motion Backdrop (persists across all pages) */}
      <BjpRegionalBackdrop3D prefersReducedMotion={prefersReducedMotion} />

      {/* Layer 4: Translucent Frosted-Glass Veil diffusing the map & 3D motion uniformly across scroll */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(250, 249, 246, 0.44) 0%, rgba(255, 253, 248, 0.36) 36%, rgba(250, 249, 246, 0.42) 72%, rgba(244, 239, 230, 0.50) 100%)'
        }}
      />

      {/* Layer 5: Subtle architectural topographic hairlines */}
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 w-full h-full opacity-[0.18]"
      >
        <g fill="none" stroke="#C8A66E" strokeWidth="0.7" strokeOpacity="0.5">
          <path d="M-80 180 C 260 110, 520 260, 880 190 S 1280 95, 1520 175" />
          <path d="M-60 360 C 310 295, 590 420, 960 340 S 1300 265, 1520 340" />
          <path d="M-80 650 C 260 575, 580 705, 920 635 S 1260 550, 1520 635" />
        </g>
        <g fill="none" stroke="#126B45" strokeWidth="0.6" strokeOpacity="0.16">
          <circle cx="1180" cy="240" r="240" />
          <circle cx="1180" cy="240" r="320" strokeDasharray="4 8" />
          <circle cx="210" cy="740" r="200" />
        </g>
      </svg>
    </div>
  );
};
