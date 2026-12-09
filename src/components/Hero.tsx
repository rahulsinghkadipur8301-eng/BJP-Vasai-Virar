import React, { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { ArrowRight, Landmark, MapPin, ShieldCheck, Users } from 'lucide-react';
import { Lang } from '../data/dossier/types';
import { HeroAtmosphere } from './HeroAtmosphere';
import { BjpEmblem } from './BvaEmblem';
import { HERO_COPY, HERO_ENTRANCE_TIMELINE, getLocalizedHeroText } from '../utils/heroConfig';

interface HeroProps {
  currentLang: Lang;
  onExploreRegion?: () => void;
  onExploreHistory?: () => void;
  onExploreLeadership?: () => void;
  onExploreElections?: () => void;
}

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

export const Hero: React.FC<HeroProps> = ({
  currentLang,
  onExploreRegion,
  onExploreHistory,
  onExploreLeadership,
  onExploreElections
}) => {
  const heroRef = useRef<HTMLElement | null>(null);
  const reducedMotion = Boolean(useReducedMotion());

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start']
  });

  const lightY = useTransform(scrollYProgress, [0, 1], [0, 36]);
  const contourY = useTransform(scrollYProgress, [0, 1], [0, 60]);
  const bgOpacity = useTransform(scrollYProgress, [0, 0.9, 1], [1, 0.94, 0.78]);

  const handleScrollToSection = (sectionId: string, fallback?: () => void) => {
    if (fallback) {
      fallback();
      return;
    }
    const target = document.getElementById(sectionId);
    if (target) {
      target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
    }
  };

  return (
    <section
      ref={heroRef}
      id="hero"
      data-testid="bjp-hero"
      className="relative w-full bg-transparent text-[#111827] overflow-x-clip border-b border-[#FF6B00]/20"
    >
      <HeroAtmosphere
        lightY={lightY}
        contourY={contourY}
        bgOpacity={bgOpacity}
        reducedMotion={reducedMotion}
      />

      {/* Subtle BJP Lotus Watermark Accent */}
      <img
        src="/bjp_logo.svg"
        alt=""
        aria-hidden="true"
        className="pointer-events-none select-none absolute -right-12 sm:right-6 top-6 w-56 sm:w-80 lg:w-96 opacity-[0.045] z-0"
      />

      {/* Top Saffron-White-Green Tricolour Hairline */}
      <div
        aria-hidden="true"
        className="relative z-10 h-[3px] w-full bg-gradient-to-r from-[#FF6B00] via-[#F4D391] to-[#075A39]"
      />

      <div className="relative z-10 max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10 pt-5 sm:pt-8 lg:pt-10 pb-8 sm:pb-12">
        {/* Institutional Header Block */}
        <div className="max-w-4xl mx-auto text-center space-y-3 sm:space-y-4">
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: HERO_ENTRANCE_TIMELINE.eyebrow.duration,
              delay: HERO_ENTRANCE_TIMELINE.eyebrow.delay,
              ease: EASE_OUT_EXPO
            }}
            className="inline-flex flex-wrap items-center justify-center gap-2.5"
          >
            <BjpEmblem size={28} />
            <span className="text-[11px] sm:text-xs font-extrabold uppercase tracking-[0.18em] text-[#B44300] font-display">
              {getLocalizedHeroText(HERO_COPY.regionEyebrow, currentLang)}
            </span>
          </motion.div>

          <motion.h1
            initial={reducedMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: HERO_ENTRANCE_TIMELINE.heading.duration,
              delay: HERO_ENTRANCE_TIMELINE.heading.delay,
              ease: EASE_OUT_EXPO
            }}
            className="text-[1.75rem] sm:text-[2.45rem] lg:text-[3.05rem] font-black tracking-[-0.02em] leading-[1.14] text-[#111827] font-marathi"
          >
            {getLocalizedHeroText(HERO_COPY.headline, currentLang)}
          </motion.h1>

          {/* Proposed Identity Line */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.42, delay: 0.24, ease: EASE_OUT_EXPO }}
            className="flex flex-col items-center gap-2"
          >
            <p className="text-sm sm:text-base font-extrabold tracking-[0.12em] uppercase text-[#FF6B00] font-marathi">
              {getLocalizedHeroText(HERO_COPY.proposedIdentityLine, currentLang)}
            </p>
            <div className="flex items-center justify-center gap-1.5" aria-hidden="true">
              <span className="w-10 h-[2.5px] rounded-full bg-[#FF6B00]" />
              <span className="w-5 h-[2.5px] rounded-full bg-[#D4A000]" />
              <span className="w-10 h-[2.5px] rounded-full bg-[#138808]" />
            </div>
          </motion.div>

          <motion.p
            initial={reducedMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.48, delay: 0.3, ease: EASE_OUT_EXPO }}
            className="max-w-3xl mx-auto text-sm sm:text-[15.5px] text-[#374151] leading-relaxed font-marathi"
          >
            {getLocalizedHeroText(HERO_COPY.subtitle, currentLang)}
          </motion.p>
        </div>

        {/* 4-Card Editorial Leadership Gallery — Real User-Supplied Portraits */}
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: HERO_ENTRANCE_TIMELINE.portrait.duration,
            delay: HERO_ENTRANCE_TIMELINE.portrait.delay,
            ease: EASE_OUT_EXPO
          }}
          data-testid="hero-leadership-gallery"
          className="mt-7 sm:mt-9 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5"
        >
          {HERO_COPY.leaders.map((leader, idx) => {
            const isNational = leader.tier === 'national-state';
            return (
              <article
                key={leader.id}
                data-testid={`hero-leader-card-${leader.id}`}
                className="group relative flex flex-col rounded-2xl bg-white/95 border border-[#E5E7EB] hover:border-[#FF6B00]/55 shadow-[0_10px_28px_rgba(17,24,39,0.06)] hover:shadow-[0_16px_36px_rgba(255,107,0,0.12)] overflow-hidden transition-all duration-300"
              >
                {/* Top tier hairline */}
                <div
                  aria-hidden="true"
                  className={`h-[3px] w-full ${
                    isNational
                      ? 'bg-gradient-to-r from-[#FF6B00] via-[#F47216] to-[#D4A000]'
                      : 'bg-gradient-to-r from-[#138808] via-[#0E6B45] to-[#FF6B00]'
                  }`}
                />

                {/* Calibrated Portrait Frame — Zero Face Cropping */}
                <div className="relative h-[240px] sm:h-[260px] w-full overflow-hidden flex items-end justify-center px-3 pt-4 bg-gradient-to-b from-[#FFF7ED] via-[#FAF9F5] to-[#F3EDE2]">
                  {/* Subtle Lotus Watermark Glow */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 pointer-events-none"
                    style={{
                      background: isNational
                        ? 'radial-gradient(ellipse 68% 58% at 50% 42%, rgba(255, 107, 0, 0.14) 0%, rgba(250, 249, 245, 0) 72%)'
                        : 'radial-gradient(ellipse 68% 58% at 50% 42%, rgba(19, 136, 8, 0.11) 0%, rgba(250, 249, 245, 0) 72%)'
                    }}
                  />
                  <img
                    src={leader.image}
                    alt={getLocalizedHeroText(leader.name, currentLang)}
                    loading={idx < 2 ? 'eager' : 'lazy'}
                    decoding="async"
                    className="relative z-10 h-[94%] w-auto max-w-[96%] object-contain object-bottom drop-shadow-[0_10px_20px_rgba(17,24,39,0.18)] transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-white/95 to-transparent pointer-events-none z-20"
                  />
                </div>

                {/* Factual Caption & Constitutional Role */}
                <div className="flex-1 flex flex-col justify-between p-4 pt-2.5 text-center bg-white">
                  <div>
                    <p
                      className={`text-[10px] font-mono font-bold uppercase tracking-[0.16em] ${
                        isNational ? 'text-[#B44300]' : 'text-[#0E6B45]'
                      }`}
                    >
                      {getLocalizedHeroText(leader.eyebrow, currentLang)}
                    </p>
                    <h2 className="mt-1 text-base sm:text-[17px] font-black text-[#111827] font-marathi leading-snug">
                      {getLocalizedHeroText(leader.name, currentLang)}
                    </h2>
                    <p className="mt-0.5 text-xs font-bold text-[#374151] font-marathi">
                      {getLocalizedHeroText(leader.role, currentLang)}
                    </p>
                  </div>
                  <p className="mt-2.5 pt-2 border-t border-[#F1F5F9] text-[11px] font-medium text-[#64748B] font-marathi">
                    {getLocalizedHeroText(leader.constituencyOrScope, currentLang)}
                  </p>
                </div>
              </article>
            );
          })}
        </motion.div>

        {/* Primary Action Row */}
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: HERO_ENTRANCE_TIMELINE.cta.duration,
            delay: HERO_ENTRANCE_TIMELINE.cta.delay,
            ease: EASE_OUT_EXPO
          }}
          className="mt-7 sm:mt-8 flex flex-col sm:flex-row flex-wrap items-center justify-center gap-3"
        >
          <button
            type="button"
            data-testid="hero-cta-leadership"
            onClick={() => handleScrollToSection('leadership', onExploreLeadership)}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[46px] rounded-xl bg-[#FF6B00] hover:bg-[#B44300] text-white text-xs sm:text-sm font-extrabold uppercase tracking-wider shadow-[0_8px_22px_rgba(255,107,0,0.28)] transition-colors cursor-pointer"
          >
            <Users className="w-4 h-4 shrink-0" />
            <span>{getLocalizedHeroText(HERO_COPY.ctaLeadership, currentLang)}</span>
            <ArrowRight className="w-4 h-4 shrink-0" />
          </button>

          <button
            type="button"
            data-testid="hero-cta-elections"
            onClick={() => handleScrollToSection('elections', onExploreElections || onExploreHistory)}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[46px] rounded-xl bg-[#111827] hover:bg-[#1E293B] text-white text-xs sm:text-sm font-extrabold uppercase tracking-wider transition-colors cursor-pointer"
          >
            <Landmark className="w-4 h-4 shrink-0 text-[#FF6B00]" />
            <span>{getLocalizedHeroText(HERO_COPY.ctaElections, currentLang)}</span>
          </button>

          <button
            type="button"
            data-testid="hero-cta-discover"
            onClick={() => handleScrollToSection('explore-vasai-virar', onExploreRegion)}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[46px] rounded-xl bg-white hover:bg-[#ECFDF5] text-[#0E6B45] border border-[#138808]/35 text-xs sm:text-sm font-extrabold uppercase tracking-wider transition-colors cursor-pointer"
          >
            <MapPin className="w-4 h-4 shrink-0" />
            <span>{getLocalizedHeroText(HERO_COPY.ctaDiscover, currentLang)}</span>
          </button>
        </motion.div>

        {/* Transparent Non-Official Public Information Line */}
        <div className="mt-5 flex items-center justify-center gap-2 text-[11px] text-[#64748B] font-marathi text-center">
          <ShieldCheck className="w-3.5 h-3.5 text-[#138808] shrink-0" />
          <span>{getLocalizedHeroText(HERO_COPY.disclosureShort, currentLang)}</span>
        </div>
      </div>
    </section>
  );
};
