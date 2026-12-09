import React from 'react';
import { MotionValue, motion } from 'motion/react';

interface HeroAtmosphereProps {
  lightY: MotionValue<number>;
  contourY: MotionValue<number>;
  bgOpacity: MotionValue<number>;
  reducedMotion: boolean;
}

/**
 * Editorial Saffron, Warm Ivory & Lotus Green Hero Background Atmosphere.
 * Uses subtle Konkan coastal topographic contours and restrained saffron-gold warmth.
 */
export const HeroAtmosphere: React.FC<HeroAtmosphereProps> = ({
  lightY,
  contourY,
  bgOpacity,
  reducedMotion
}) => {
  return (
    <motion.div
      aria-hidden="true"
      style={reducedMotion ? undefined : { opacity: bgOpacity }}
      className="absolute inset-0 z-0 overflow-hidden pointer-events-none select-none"
    >
      {/* Layer 1: Warm sunlit saffron & lotus-green corner ambient warmth */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(60% 55% at 12% 12%, rgba(255, 107, 0, 0.08) 0%, rgba(250, 249, 245, 0) 64%), radial-gradient(52% 50% at 88% 16%, rgba(19, 136, 8, 0.06) 0%, rgba(250, 249, 245, 0) 68%)'
        }}
      />

      {/* Layer 2: Soft central saffron-gold light field */}
      <motion.div
        style={reducedMotion ? undefined : { y: lightY }}
        className="absolute inset-0 flex items-center justify-center"
      >
        <div
          className={`${reducedMotion ? '' : 'bjp-hero-light-drift'} absolute top-[46%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-[520px] h-[440px] sm:w-[680px] sm:h-[540px] lg:w-[860px] lg:h-[620px] rounded-full`}
          style={{
            background:
              'radial-gradient(ellipse at 50% 48%, rgba(255, 107, 0, 0.09) 0%, rgba(212, 160, 0, 0.05) 44%, rgba(250, 249, 245, 0) 74%)'
          }}
        />
      </motion.div>

      {/* Layer 3: Subtle Konkan & Palghar coastal topographic contours in saffron & lotus green */}
      <motion.div
        style={reducedMotion ? undefined : { y: contourY }}
        className="absolute -inset-x-6 -top-6 -bottom-6 flex items-center justify-center"
      >
        <svg
          viewBox="0 0 1440 680"
          fill="none"
          preserveAspectRatio="xMidYMid slice"
          className="w-full h-full"
        >
          <path
            d="M -60 155 C 145 102, 285 210, 492 178 C 682 148, 845 72, 1085 112 C 1245 138, 1365 108, 1500 72"
            stroke="#FF6B00"
            strokeWidth="1.05"
            strokeOpacity="0.11"
          />
          <path
            d="M -60 210 C 175 162, 335 256, 540 226 C 728 198, 888 128, 1120 162 C 1272 184, 1384 156, 1500 128"
            stroke="#B44300"
            strokeWidth="0.85"
            strokeOpacity="0.075"
          />
          <path
            d="M -60 518 C 190 472, 390 554, 650 518 C 880 486, 1085 436, 1295 476 C 1385 493, 1448 486, 1500 474"
            stroke="#138808"
            strokeWidth="1.05"
            strokeOpacity="0.095"
          />
          <path
            d="M -60 564 C 215 524, 422 596, 682 560 C 908 528, 1110 484, 1320 520 C 1396 534, 1455 528, 1500 518"
            stroke="#0E6B45"
            strokeWidth="0.85"
            strokeOpacity="0.07"
          />
          <path
            d="M -40 370 C 260 338, 490 398, 740 364 C 985 330, 1220 380, 1480 342"
            stroke="#D4A000"
            strokeWidth="0.9"
            strokeOpacity="0.095"
          />
        </svg>
      </motion.div>

      <div className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#FAF9F5]/55 to-transparent" />
    </motion.div>
  );
};
