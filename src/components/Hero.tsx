import React, { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { ArrowDown, ArrowRight, IdCard, MapPin } from 'lucide-react';
import { Lang, RouteId } from '../data/dossier/types';
import { HERO_COPY, getLocalizedHeroText } from '../utils/heroConfig';

interface HeroProps {
  currentLang: Lang;
  onNavigate: (route: RouteId, subTab?: string, originSectionId?: string) => void;
  onScrollToSection?: (sectionId: string) => void;
}

const HERO_BACKGROUND_VIDEOS = [
  { id: 'hero-vid-1', src: '/videos/bjp_hero_bg_4.mp4' },
  { id: 'hero-vid-2', src: '/videos/bjp_hero_bg_3.mp4' },
  { id: 'hero-vid-3', src: '/videos/bjp_hero_bg_1.mp4' },
  { id: 'hero-vid-4', src: '/videos/bjp_hero_bg_2.mp4' }
] as const;

/**
 * Editorial Homepage Hero:
 * - Homepage Hero ONLY: Plays all 4 user-uploaded BJP regional videos in a muted autoplay background mosaic
 *   (Slot 1: #4, Slot 2: #3, Slot 3: #1, Slot 4: #2) at 70% opacity softened by a light warm glass scrim.
 * - Desktop: 12-column balanced 3-zone stage (Sabka Saath | Center Trio Visual | Sabka Vikas)
 * - Mobile: Compact vertical flow fitting cleanly in ~1.2 scrolls
 * - CTAs scroll smoothly inline to Regional Elected Leadership, BJP Offices, and Digital Membership
 */
export const Hero: React.FC<HeroProps> = ({
  currentLang,
  onScrollToSection
}) => {
  const prefersReduced = Boolean(useReducedMotion());
  const sectionRef = useRef<HTMLElement | null>(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start']
  });

  const trioParallaxY = useTransform(scrollYProgress, [0, 1], [0, -16]);

  const scrollToNext = (sectionId = 'home-leadership') => {
    if (onScrollToSection) {
      onScrollToSection(sectionId);
      return;
    }
    const target = document.getElementById(sectionId);
    if (target) {
      target.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'start' });
    }
  };

  return (
    <section
      ref={sectionRef}
      id="home-hero"
      data-testid="home-hero"
      aria-label={getLocalizedHeroText(HERO_COPY.headline, currentLang)}
      className="relative overflow-hidden border-b border-[#E6DFD3]/85"
    >
      {/* Homepage-Only Full-Bleed 4-Video Muted Autoplay Background Mosaic (70% opacity) */}
      <div
        aria-hidden="true"
        data-testid="hero-bg-video-quad"
        className="pointer-events-none absolute inset-0 z-0 grid grid-cols-2 grid-rows-2 gap-0 overflow-hidden"
      >
        {HERO_BACKGROUND_VIDEOS.map((vid) => (
          <div key={vid.id} className="relative w-full h-full overflow-hidden bg-[#EAE2D4]">
            <video
              src={vid.src}
              autoPlay={!prefersReduced}
              loop
              muted
              playsInline
              preload="auto"
              data-testid={vid.id}
              className="w-full h-full object-cover scale-[1.03] saturate-[0.98] contrast-[1.0] opacity-70"
            />
          </div>
        ))}
      </div>

      {/* Balanced Warm Saffron-Ivory Glass Scrim keeping 70% Videos Vivid & Foreground Crisp */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1]"
        style={{
          background:
            'radial-gradient(ellipse 64% 58% at 50% 46%, rgba(255, 253, 248, 0.44) 0%, rgba(250, 247, 240, 0.52) 54%, rgba(245, 239, 229, 0.62) 100%), linear-gradient(180deg, rgba(255, 153, 51, 0.06) 0%, rgba(255, 253, 248, 0.08) 55%, rgba(18, 107, 69, 0.06) 100%)'
        }}
      />

      <div className="bva-container relative z-10 pt-4 pb-6 sm:pt-6 sm:pb-8 lg:min-h-[calc(100svh-84px)] lg:max-h-[820px] lg:py-7 flex flex-col justify-between">
        {/* Regional BJP Branding & Location Line */}
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col items-center text-center mb-3 lg:mb-2"
        >
          <div className="inline-flex items-center gap-2 text-[11px] sm:text-xs font-bold uppercase tracking-[0.16em] text-[#B8520A]">
            <span>{getLocalizedHeroText(HERO_COPY.eyebrow, currentLang)}</span>
          </div>
          <h1 className="sr-only">
            {getLocalizedHeroText(HERO_COPY.headline, currentLang)} —{' '}
            {getLocalizedHeroText(HERO_COPY.sabkaSaath.headline, currentLang)},{' '}
            {getLocalizedHeroText(HERO_COPY.sabkaVikas.headline, currentLang)}
          </h1>
          <p className="mt-1 text-xs sm:text-[13px] font-semibold text-[#126B45] tracking-[0.02em]">
            {getLocalizedHeroText(HERO_COPY.proposedIdentityLine, currentLang)}
          </p>
        </motion.div>

        {/* Main 3-Zone Editorial Hero Stage */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-center my-auto">
          {/* LEFT COLUMN (Desktop col 1-3, Mobile order 2): SABKA SAATH */}
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.55, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            className="order-2 lg:order-1 lg:col-span-3 text-left flex flex-col justify-center"
          >
            <div className="bjp-glass-card rounded-3xl p-4 sm:p-5 xl:p-6">
              <p className="text-[11px] font-bold uppercase tracking-[0.15em] text-[#126B45]">
                {getLocalizedHeroText(HERO_COPY.sabkaSaath.eyebrow, currentLang)}
              </p>
              <h2
                data-testid="hero-sabka-saath"
                className="mt-1.5 font-display text-[1.75rem] sm:text-[2rem] xl:text-[2.2rem] font-extrabold tracking-[-0.03em] leading-[1.1] text-[#15191D]"
              >
                {getLocalizedHeroText(HERO_COPY.sabkaSaath.headline, currentLang)}
              </h2>
              <div
                aria-hidden="true"
                className="mt-3 h-[3px] w-14 rounded-full bg-gradient-to-r from-[#FF9933] via-[#E87722] to-[#126B45]"
              />
              <p className="mt-3 text-[13.5px] leading-[1.62] text-[#3F4952]">
                {getLocalizedHeroText(HERO_COPY.sabkaSaath.body, currentLang)}
              </p>

              <div className="hidden lg:flex flex-wrap items-center gap-2.5 mt-5">
                <button
                  type="button"
                  data-testid="hero-cta-leadership"
                  onClick={() => scrollToNext('home-leadership')}
                  className="bjp-btn-primary text-[13px] px-4 w-full justify-center"
                >
                  <span>{getLocalizedHeroText(HERO_COPY.primaryCta, currentLang)}</span>
                  <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                </button>
              </div>
            </div>
          </motion.div>

          {/* CENTER STAGE (Desktop col 4-9, Mobile order 1): UPLOADED TRIO VISUAL */}
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 16, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}
            style={prefersReduced ? undefined : { y: trioParallaxY }}
            className="order-1 lg:order-2 lg:col-span-6 relative flex flex-col items-center justify-end"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-8 bottom-6 top-6 rounded-full blur-3xl opacity-45"
              style={{
                background:
                  'radial-gradient(circle at 50% 45%, rgba(255, 153, 51, 0.24) 0%, rgba(18, 107, 69, 0.09) 52%, transparent 75%)'
              }}
            />

            <div className="relative w-full max-w-[700px] mx-auto">
              <img
                src={HERO_COPY.heroTrioImage}
                alt={getLocalizedHeroText(HERO_COPY.heroTrioAlt, currentLang)}
                data-testid="hero-trio-image"
                loading="eager"
                decoding="async"
                fetchPriority="high"
                className="relative z-10 w-full h-auto max-h-[340px] sm:max-h-[440px] lg:max-h-[500px] object-contain mx-auto drop-shadow-[0_18px_28px_rgba(21,25,29,0.14)]"
                style={{
                  maskImage:
                    'linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,1) 86%, rgba(0,0,0,0) 100%)',
                  WebkitMaskImage:
                    'linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,1) 86%, rgba(0,0,0,0) 100%)'
                }}
              />

              <div className="relative z-20 -mt-4 sm:-mt-5 mx-auto max-w-xl px-4 py-2 rounded-2xl bjp-glass-card text-center">
                <p className="text-[11px] sm:text-xs font-bold tracking-[0.02em] text-[#15191D]">
                  {currentLang === 'mr'
                    ? 'खा. डॉ. हेमंत विष्णू सावरा (पालघर) · आ. राजन नाईक (नालासोपारा) · आ. अ‍ॅड. स्नेहा दुबे पंडित (वसई)'
                    : currentLang === 'hi'
                    ? 'सांसद डॉ. हेमंत विष्णु सावरा (पालघर) · वि. राजन नाईक (नालासोपारा) · वि. एड. स्नेहा दुबे पंडित (वसई)'
                    : 'MP Dr. Hemant Savara (Palghar) · MLA Rajan Naik (Nalasopara) · MLA Sneha Dubey-Pandit (Vasai)'}
                </p>
              </div>
            </div>
          </motion.div>

          {/* RIGHT COLUMN (Desktop col 10-12, Mobile order 3): SABKA VIKAS */}
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.55, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
            className="order-3 lg:order-3 lg:col-span-3 text-left lg:text-right flex flex-col justify-center"
          >
            <div className="bjp-glass-card rounded-3xl p-4 sm:p-5 xl:p-6">
              <p className="text-[11px] font-bold uppercase tracking-[0.15em] text-[#B8520A]">
                {getLocalizedHeroText(HERO_COPY.sabkaVikas.eyebrow, currentLang)}
              </p>
              <h2
                data-testid="hero-sabka-vikas"
                className="mt-1.5 font-display text-[1.75rem] sm:text-[2rem] xl:text-[2.2rem] font-extrabold tracking-[-0.03em] leading-[1.1] text-[#15191D]"
              >
                {getLocalizedHeroText(HERO_COPY.sabkaVikas.headline, currentLang)}
              </h2>
              <div
                aria-hidden="true"
                className="mt-3 h-[3px] w-14 rounded-full bg-gradient-to-r from-[#126B45] via-[#E87722] to-[#FF9933] lg:ml-auto"
              />
              <p className="mt-3 text-[13.5px] leading-[1.62] text-[#3F4952]">
                {getLocalizedHeroText(HERO_COPY.sabkaVikas.body, currentLang)}
              </p>

              <div className="hidden lg:flex flex-col gap-2.5 mt-5">
                <button
                  type="button"
                  onClick={() => scrollToNext('home-offices')}
                  className="bjp-btn-secondary text-[13px] px-3.5 min-h-[42px] w-full justify-center"
                >
                  <MapPin className="w-3.5 h-3.5 text-[#126B45]" aria-hidden="true" />
                  <span>{getLocalizedHeroText(HERO_COPY.secondaryCta, currentLang)}</span>
                </button>
                <button
                  type="button"
                  onClick={() => scrollToNext('home-membership')}
                  className="bjp-btn-forest text-[13px] px-3.5 min-h-[42px] w-full justify-center"
                >
                  <IdCard className="w-3.5 h-3.5 text-[#FF9933]" aria-hidden="true" />
                  <span>{getLocalizedHeroText(HERO_COPY.membershipCta, currentLang)}</span>
                </button>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Mobile CTA Row */}
        <div className="mt-4 flex flex-col sm:flex-row lg:hidden items-stretch sm:items-center justify-center gap-2.5">
          <button
            type="button"
            data-testid="mobile-hero-cta-leadership"
            onClick={() => scrollToNext('home-leadership')}
            className="bjp-btn-primary w-full sm:w-auto"
          >
            <span>{getLocalizedHeroText(HERO_COPY.primaryCta, currentLang)}</span>
            <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => scrollToNext('home-membership')}
            className="bjp-btn-forest w-full sm:w-auto"
          >
            <IdCard className="w-4 h-4 text-[#FF9933] shrink-0" aria-hidden="true" />
            <span>{getLocalizedHeroText(HERO_COPY.membershipCta, currentLang)}</span>
          </button>
        </div>

        {/* Desktop Scroll Cue */}
        <div className="hidden lg:flex items-center justify-center pt-3">
          <button
            type="button"
            onClick={() => scrollToNext('home-leadership')}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-semibold text-[#58626B] hover:text-[#15191D] hover:bg-[#FFFDF8]/80 border border-transparent hover:border-[#E6DFD3] transition-all cursor-pointer"
          >
            <span>{getLocalizedHeroText(HERO_COPY.scrollHint, currentLang)}</span>
            <motion.span
              animate={prefersReduced ? undefined : { y: [0, 3, 0] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
            >
              <ArrowDown className="w-3.5 h-3.5 text-[#E87722]" aria-hidden="true" />
            </motion.span>
          </button>
        </div>
      </div>
    </section>
  );
};
