import React, { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { ArrowDown, ArrowRight, IdCard, MapPin, Users } from 'lucide-react';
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
 *   (Slot 1: #4, Slot 2: #3, Slot 3: #1, Slot 4: #2) at 85% opacity with a clean warm scrim.
 * - Desktop: 12-column balanced 3-zone stage (Sabka Saath | Center Trio Visual | Sabka Vikas)
 * - Mobile (< 768px): Compact native app-style hero banner fitting cleanly above the fold with direct page CTAs
 */
export const Hero: React.FC<HeroProps> = ({
  currentLang,
  onNavigate,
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
      className="relative overflow-hidden md:border-b border-[#E6DFD3]/85"
    >
      {/* Homepage-Only Full-Bleed 4-Video Muted Autoplay Background Mosaic on BOTH Mobile & Desktop (85% opacity) */}
      <div
        aria-hidden="true"
        data-testid="hero-bg-video-quad"
        className="pointer-events-none grid absolute inset-0 z-0 grid-cols-2 grid-rows-2 gap-0 overflow-hidden"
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
              className="w-full h-full object-cover scale-[1.03] saturate-[1.02] contrast-[1.02] opacity-85"
            />
          </div>
        ))}
      </div>

      {/* Light Warm Scrim keeping 85% Videos Vivid & Foreground Text/Cards Crisp across Mobile & Desktop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1]"
        style={{
          background:
            'radial-gradient(ellipse 68% 60% at 50% 45%, rgba(255, 253, 248, 0.30) 0%, rgba(250, 247, 240, 0.38) 54%, rgba(245, 239, 229, 0.48) 100%), linear-gradient(180deg, rgba(255, 153, 51, 0.06) 0%, rgba(255, 253, 248, 0.06) 55%, rgba(18, 107, 69, 0.07) 100%)'
        }}
      />

      {/* ================================================================
          MOBILE FULL-SCREEN APP HERO (< 768px): Fits 100% to Mobile Viewport
         ================================================================ */}
      <div
        data-testid="mobile-fullscreen-hero"
        className="md:hidden bva-container relative z-10 h-[calc(100dvh-142px)] min-h-[480px] py-2.5 flex flex-col justify-between gap-2 overflow-hidden"
      >
        <div className="flex flex-col items-center text-center">
          <div className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#FFFDF8]/90 border border-[#FF9933]/35 text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#B8520A] shadow-xs">
            {getLocalizedHeroText(HERO_COPY.eyebrow, currentLang)}
          </div>
          <h1 className="sr-only">
            {getLocalizedHeroText(HERO_COPY.headline, currentLang)} —{' '}
            {getLocalizedHeroText(HERO_COPY.sabkaSaath.headline, currentLang)},{' '}
            {getLocalizedHeroText(HERO_COPY.sabkaVikas.headline, currentLang)}
          </h1>
          <p className="mt-1 text-[11.5px] font-bold text-[#104E33] bg-[#FFFDF8]/88 px-2.5 py-0.5 rounded-full">
            {getLocalizedHeroText(HERO_COPY.proposedIdentityLine, currentLang)}
          </p>
        </div>

        {/* Cleanly Framed Trio Portrait */}
        <div className="relative w-full max-w-[356px] mx-auto flex-1 min-h-0 flex flex-col justify-center">
          <img
            src={HERO_COPY.heroTrioImage}
            alt={getLocalizedHeroText(HERO_COPY.heroTrioAlt, currentLang)}
            data-testid="hero-trio-image-mobile"
            loading="eager"
            decoding="async"
            fetchPriority="high"
            className="relative z-10 w-full h-auto max-h-[250px] min-[390px]:max-h-[272px] object-contain mx-auto drop-shadow-[0_14px_22px_rgba(21,25,29,0.22)]"
            style={{
              maskImage:
                'linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,1) 86%, rgba(0,0,0,0) 100%)',
              WebkitMaskImage:
                'linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,1) 86%, rgba(0,0,0,0) 100%)'
            }}
          />
          <div className="relative z-20 -mt-2.5 mx-auto w-full px-2.5 py-1.5 rounded-xl bg-[#FFFDF8]/92 border border-[#E6DFD3] shadow-sm text-center">
            <p className="text-[10px] min-[390px]:text-[10.5px] font-extrabold text-[#15191D] leading-snug">
              {currentLang === 'mr'
                ? 'खा. डॉ. हेमंत सावरा · आ. राजन बाळकृष्ण नाईक · आ. स्नेहा दुबे पंडित'
                : currentLang === 'hi'
                ? 'सांसद डॉ. हेमंत सावरा · वि. राजन बालकृष्ण नाईक · वि. स्नेहा दुबे पंडित'
                : 'MP Dr. Hemant Savara · MLA Rajan Balkrishna Naik · MLA Sneha Dube Pandit'}
            </p>
          </div>
        </div>

        {/* Compact Side-by-Side Sabka Saath & Sabka Vikas Pillars */}
        <div className="grid grid-cols-2 gap-2 shrink-0">
          <div className="rounded-2xl bg-[#FFFDF8]/88 border border-[#E6DFD3] p-2.5 shadow-xs">
            <p className="text-[9px] font-extrabold uppercase tracking-[0.11em] text-[#126B45]">
              {getLocalizedHeroText(HERO_COPY.sabkaSaath.eyebrow, currentLang)}
            </p>
            <h2 className="mt-0.5 font-display text-[15px] font-extrabold text-[#15191D] leading-tight">
              {getLocalizedHeroText(HERO_COPY.sabkaSaath.headline, currentLang)}
            </h2>
            <div className="mt-1 h-[2.5px] w-9 rounded-full bg-gradient-to-r from-[#FF9933] to-[#126B45]" />
            <p className="mt-1 text-[10.5px] leading-snug text-[#3F4952] line-clamp-3">
              {getLocalizedHeroText(HERO_COPY.sabkaSaath.body, currentLang)}
            </p>
          </div>

          <div className="rounded-2xl bg-[#FFFDF8]/88 border border-[#E6DFD3] p-2.5 shadow-xs">
            <p className="text-[9px] font-extrabold uppercase tracking-[0.11em] text-[#B8520A]">
              {getLocalizedHeroText(HERO_COPY.sabkaVikas.eyebrow, currentLang)}
            </p>
            <h2 className="mt-0.5 font-display text-[15px] font-extrabold text-[#15191D] leading-tight">
              {getLocalizedHeroText(HERO_COPY.sabkaVikas.headline, currentLang)}
            </h2>
            <div className="mt-1 h-[2.5px] w-9 rounded-full bg-gradient-to-r from-[#126B45] to-[#FF9933]" />
            <p className="mt-1 text-[10.5px] leading-snug text-[#3F4952] line-clamp-3">
              {getLocalizedHeroText(HERO_COPY.sabkaVikas.body, currentLang)}
            </p>
          </div>
        </div>

        {/* Direct-Page Mobile App Primary Action Buttons */}
        <div className="grid grid-cols-2 gap-2 shrink-0 pb-0.5">
          <button
            type="button"
            data-testid="mobile-hero-cta-membership"
            onClick={() => onNavigate('membership')}
            className="min-h-[42px] px-3 py-2 rounded-2xl bg-gradient-to-r from-[#FF9933] to-[#E87722] text-[#15191D] text-xs font-extrabold inline-flex items-center justify-center gap-1.5 shadow-sm active:scale-[0.98] transition-transform cursor-pointer"
          >
            <IdCard className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>
              {currentLang === 'mr'
                ? 'डिजिटल कार्ड'
                : currentLang === 'hi'
                ? 'डिजिटल कार्ड'
                : 'Digital Card'}
            </span>
          </button>

          <button
            type="button"
            data-testid="mobile-hero-cta-leadership"
            onClick={() => onNavigate('leadership')}
            className="min-h-[42px] px-3 py-2 rounded-2xl bg-[#126B45] text-[#FFFDF8] text-xs font-extrabold inline-flex items-center justify-center gap-1.5 shadow-sm active:scale-[0.98] transition-transform cursor-pointer"
          >
            <Users className="w-4 h-4 text-[#FFBE78] shrink-0" aria-hidden="true" />
            <span>
              {currentLang === 'mr'
                ? 'नेतृत्व पहा'
                : currentLang === 'hi'
                ? 'नेतृत्व देखें'
                : 'Meet Leaders'}
            </span>
          </button>
        </div>
      </div>

      {/* ================================================================
          DESKTOP & TABLET 3-ZONE EDITORIAL HERO STAGE (md+)
         ================================================================ */}
      <div className="hidden md:flex bva-container relative z-10 pt-6 pb-8 lg:min-h-[calc(100svh-84px)] lg:max-h-[820px] lg:py-7 flex-col justify-between">
        {/* Regional BJP Branding & Location Line */}
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col items-center text-center mb-3 lg:mb-2"
        >
          <div className="inline-flex items-center gap-2 px-3 py-0.5 rounded-full bg-[#FFFDF8]/78 backdrop-blur-sm text-xs font-bold uppercase tracking-[0.16em] text-[#B8520A]">
            <span>{getLocalizedHeroText(HERO_COPY.eyebrow, currentLang)}</span>
          </div>
          <p className="mt-1 px-3 py-0.5 rounded-full bg-[#FFFDF8]/72 backdrop-blur-sm text-[13px] font-semibold text-[#126B45] tracking-[0.02em]">
            {getLocalizedHeroText(HERO_COPY.proposedIdentityLine, currentLang)}
          </p>
        </motion.div>

        {/* Main 3-Zone Editorial Hero Stage */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-center my-auto">
          {/* LEFT COLUMN (Desktop col 1-3): SABKA SAATH */}
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.55, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            className="order-2 lg:order-1 lg:col-span-3 text-left flex flex-col justify-center"
          >
            <div className="bjp-glass-card rounded-3xl p-5 xl:p-6">
              <p className="text-[11px] font-bold uppercase tracking-[0.15em] text-[#126B45]">
                {getLocalizedHeroText(HERO_COPY.sabkaSaath.eyebrow, currentLang)}
              </p>
              <h2
                data-testid="hero-sabka-saath"
                className="mt-1.5 font-display text-[2rem] xl:text-[2.2rem] font-extrabold tracking-[-0.03em] leading-[1.1] text-[#15191D]"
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

          {/* CENTER STAGE (Desktop col 4-9): UPLOADED TRIO VISUAL */}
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
                className="relative z-10 w-full h-auto max-h-[420px] lg:max-h-[500px] object-contain mx-auto drop-shadow-[0_18px_28px_rgba(21,25,29,0.16)]"
                style={{
                  maskImage:
                    'linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,1) 86%, rgba(0,0,0,0) 100%)',
                  WebkitMaskImage:
                    'linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,1) 86%, rgba(0,0,0,0) 100%)'
                }}
              />

              <div className="relative z-20 -mt-5 mx-auto max-w-xl px-4 py-2 rounded-2xl bjp-glass-card text-center">
                <p className="text-xs font-bold tracking-[0.02em] text-[#15191D]">
                  {currentLang === 'mr'
                    ? 'खा. डॉ. हेमंत विष्णू सावरा (पालघर) · आ. राजन बाळकृष्ण नाईक (नालासोपारा) · आ. स्नेहा दुबे पंडित (वसई)'
                    : currentLang === 'hi'
                    ? 'सांसद डॉ. हेमंत विष्णु सावरा (पालघर) · वि. राजन बालकृष्ण नाईक (नालासोपारा) · वि. स्नेहा दुबे पंडित (वसई)'
                    : 'MP Dr. Hemant Savara (Palghar) · MLA Rajan Balkrishna Naik (Nalasopara) · MLA Sneha Dube Pandit (Vasai)'}
                </p>
              </div>
            </div>
          </motion.div>

          {/* RIGHT COLUMN (Desktop col 10-12): SABKA VIKAS */}
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.55, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
            className="order-3 lg:order-3 lg:col-span-3 text-left lg:text-right flex flex-col justify-center"
          >
            <div className="bjp-glass-card rounded-3xl p-5 xl:p-6">
              <p className="text-[11px] font-bold uppercase tracking-[0.15em] text-[#B8520A]">
                {getLocalizedHeroText(HERO_COPY.sabkaVikas.eyebrow, currentLang)}
              </p>
              <h2
                data-testid="hero-sabka-vikas"
                className="mt-1.5 font-display text-[2rem] xl:text-[2.2rem] font-extrabold tracking-[-0.03em] leading-[1.1] text-[#15191D]"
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

        {/* Desktop Scroll Cue */}
        <div className="hidden lg:flex items-center justify-center pt-3">
          <button
            type="button"
            onClick={() => scrollToNext('home-leadership')}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-semibold text-[#15191D] bg-[#FFFDF8]/80 hover:bg-[#FFFDF8] border border-[#E6DFD3] transition-all cursor-pointer shadow-xs"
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
