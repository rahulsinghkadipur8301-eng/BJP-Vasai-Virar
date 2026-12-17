import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform
} from 'motion/react';
import { ArrowDown, ArrowRight, IdCard, MapPin, Users } from 'lucide-react';
import { Lang, RouteId } from '../data/dossier/types';
import {
  HERO_COPY,
  HERO_TRIO_ROTATION_MS,
  getLocalizedHeroText,
  getNextHeroTrioIndex
} from '../utils/heroConfig';
import { computePointerNormalized } from '../utils/heroMotionMath';
import {
  REGIONAL_GROWTH_ACCORDION_LABELS,
  pickLocalizedText
} from '../utils/regionalGrowthMetrics';
import { HeroMotionCard } from './HeroMotionCard';
import { RegionalGrowthAccordionBody } from './RegionalGrowthAccordionBody';

interface HeroProps {
  currentLang: Lang;
  onNavigate: (route: RouteId, subTab?: string, originSectionId?: string) => void;
  onScrollToSection?: (sectionId: string) => void;
}

const HERO_BACKGROUND_VIDEOS = [
  { id: 'hero-vid-1', src: '/videos/bjp_hero_bg_4.mp4?v=hd2' },
  { id: 'hero-vid-2', src: '/videos/bjp_hero_bg_3.mp4?v=hd2' },
  { id: 'hero-vid-3', src: '/videos/bjp_hero_bg_1.mp4?v=hd2' },
  { id: 'hero-vid-4', src: '/videos/bjp_hero_bg_2.mp4?v=hd2' }
] as const;

/**
 * Editorial Homepage Hero:
 * - Direct Autoplaying 4-Video Background Mosaic: Mounts all 4 muted looping MP4 background videos
 *   immediately with zero poster/thumbnail overlays, enforces DOM muted/playsInline attributes for
 *   reliable cross-browser autoplay, and auto-pauses when scrolled offscreen or tab is hidden.
 * - Viewport-Aware Mounting: Mounts only the active breakpoint stage (mobile or desktop) so hidden
 *   breakpoint images never compete for bandwidth on initial load.
 */
export const Hero: React.FC<HeroProps> = ({
  currentLang,
  onNavigate,
  onScrollToSection
}) => {
  const prefersReduced = Boolean(useReducedMotion());
  const sectionRef = useRef<HTMLElement | null>(null);
  const videoRefs = useRef<Array<HTMLVideoElement | null>>([]);
  const [activeTrioIndex, setActiveTrioIndex] = useState(0);
  const [isRegionalGrowthExpanded, setIsRegionalGrowthExpanded] = useState(false);
  const [isDesktopViewport, setIsDesktopViewport] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 768 : true
  );

  const activeTrioSlide =
    HERO_COPY.heroTrioSlides[activeTrioIndex] || HERO_COPY.heroTrioSlides[0];

  // Track desktop vs mobile breakpoint so hidden breakpoint images do not eagerly fetch
  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia('(min-width: 768px)');
    const sync = () => setIsDesktopViewport(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  // Automatically rotate through all 3 hero leadership trio photos every 2.5 seconds
  useEffect(() => {
    const totalSlides = HERO_COPY.heroTrioSlides.length;
    if (totalSlides <= 1) return;

    const timer = window.setInterval(() => {
      if (!document.hidden) {
        setActiveTrioIndex((prev) => getNextHeroTrioIndex(prev, totalSlides));
      }
    }, HERO_TRIO_ROTATION_MS);

    return () => {
      window.clearInterval(timer);
    };
  }, []);

  // Ensure reliable muted autoplay across desktop & mobile, and auto-pause offscreen or when tab is hidden
  useEffect(() => {
    const sectionEl = sectionRef.current;
    if (!sectionEl || prefersReduced) return;

    let isVisible = true;
    const ensureMutedAndPlay = (vid: HTMLVideoElement | null) => {
      if (!vid) return;
      vid.defaultMuted = true;
      vid.muted = true;
      vid.playsInline = true;
      if (vid.paused) {
        void vid.play().catch(() => {});
      }
    };

    const syncPlayback = () => {
      const shouldPlay = isVisible && !document.hidden;
      videoRefs.current.forEach((vid) => {
        if (!vid) return;
        if (shouldPlay) {
          ensureMutedAndPlay(vid);
        } else if (!vid.paused) {
          vid.pause();
        }
      });
    };

    // Trigger immediate playback right on mount
    syncPlayback();

    const observer =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              isVisible = Boolean(entries[0]?.isIntersecting);
              syncPlayback();
            },
            { threshold: 0.05 }
          )
        : null;

    observer?.observe(sectionEl);
    document.addEventListener('visibilitychange', syncPlayback);
    // Recover autoplay on mobile browsers that defer playback until first touch/interaction
    window.addEventListener('pointerdown', syncPlayback, { passive: true, once: true });
    window.addEventListener('touchstart', syncPlayback, { passive: true, once: true });

    return () => {
      observer?.disconnect();
      document.removeEventListener('visibilitychange', syncPlayback);
      window.removeEventListener('pointerdown', syncPlayback);
      window.removeEventListener('touchstart', syncPlayback);
    };
  }, [prefersReduced]);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start']
  });

  const trioParallaxY = useTransform(scrollYProgress, [0, 1], [0, -16]);

  // Hero-stage ambient mouse coordinates (zero React re-renders, drives coordinated parallax across cards & trio glow)
  const heroPointerX = useMotionValue(0);
  const heroPointerY = useMotionValue(0);
  const heroStageGlowX = useSpring(useTransform(heroPointerX, [-1, 1], [-24, 24]), {
    stiffness: 120,
    damping: 22
  });
  const heroStageGlowY = useSpring(useTransform(heroPointerY, [-1, 1], [-14, 14]), {
    stiffness: 120,
    damping: 22
  });

  const handleHeroPointerMove = useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      if (prefersReduced || !isDesktopViewport) return;
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const ptr = computePointerNormalized(e.clientX, e.clientY, rect);
      heroPointerX.set(ptr.nx);
      heroPointerY.set(ptr.ny);
    },
    [prefersReduced, isDesktopViewport, heroPointerX, heroPointerY]
  );

  const handleHeroPointerLeave = useCallback(() => {
    heroPointerX.set(0);
    heroPointerY.set(0);
  }, [heroPointerX, heroPointerY]);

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
      onPointerMove={handleHeroPointerMove}
      onPointerLeave={handleHeroPointerLeave}
      aria-label={getLocalizedHeroText(HERO_COPY.headline, currentLang)}
      className="relative overflow-hidden flex-1 min-h-0 flex flex-col md:block md:border-b border-[#E6DFD3]/85"
    >
      {/* Homepage-Only Full-Bleed 4-Video Autoplaying Background Mosaic (no thumbnail/poster overlays) */}
      <div
        aria-hidden="true"
        data-testid="hero-bg-video-quad"
        className="pointer-events-none grid absolute inset-0 z-0 grid-cols-2 grid-rows-2 gap-0 overflow-hidden [contain:strict]"
      >
        {HERO_BACKGROUND_VIDEOS.map((vid, idx) => (
          <div
            key={vid.id}
            className="relative w-full h-full overflow-hidden bg-[#EAE2D4] [contain:strict]"
          >
            <video
              ref={(el) => {
                videoRefs.current[idx] = el;
                if (el) {
                  el.defaultMuted = true;
                  el.muted = true;
                  el.playsInline = true;
                }
              }}
              src={vid.src}
              autoPlay={!prefersReduced}
              loop
              muted
              playsInline
              disablePictureInPicture
              disableRemotePlayback
              preload="auto"
              onLoadedData={(e) => {
                if (!prefersReduced && e.currentTarget.paused && !document.hidden) {
                  e.currentTarget.muted = true;
                  void e.currentTarget.play().catch(() => {});
                }
              }}
              onCanPlay={(e) => {
                if (!prefersReduced && e.currentTarget.paused && !document.hidden) {
                  e.currentTarget.muted = true;
                  void e.currentTarget.play().catch(() => {});
                }
              }}
              data-testid={vid.id}
              className="relative w-full h-full object-cover scale-[1.02] saturate-[1.05] contrast-[1.03] transform-gpu will-change-transform backface-hidden"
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
          MOBILE FULL-SCREEN APP HERO (< 768px): Flex-Fitted to Any Mobile Viewport
         ================================================================ */}
      {!isDesktopViewport && (
        <div
          data-testid="mobile-fullscreen-hero"
          className={`md:hidden bva-container relative z-10 flex-1 min-h-0 w-full py-2 flex flex-col justify-between gap-1.5 ${
            isRegionalGrowthExpanded ? 'min-h-full h-auto overflow-y-auto' : 'h-full overflow-hidden'
          }`}
        >
          <div className="flex flex-col items-center text-center shrink-0">
            <div className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#FFFDF8]/92 border border-[#FF9933]/35 text-[9.5px] font-extrabold uppercase tracking-[0.14em] text-[#B8520A] shadow-xs">
              {getLocalizedHeroText(HERO_COPY.eyebrow, currentLang)}
            </div>
            <h1 className="sr-only">
              {getLocalizedHeroText(HERO_COPY.headline, currentLang)} —{' '}
              {getLocalizedHeroText(HERO_COPY.sabkaSaath.headline, currentLang)},{' '}
              {getLocalizedHeroText(HERO_COPY.sabkaVikas.headline, currentLang)}
            </h1>
            <p className="mt-1 text-[11px] font-bold text-[#104E33] bg-[#FFFDF8]/90 px-2.5 py-0.5 rounded-full leading-tight">
              {getLocalizedHeroText(HERO_COPY.proposedIdentityLine, currentLang)}
            </p>
          </div>

          {/* Cleanly Framed Auto-Rotating 3-Photo Trio Portrait (every 2.5s) */}
          <div
            data-testid="hero-trio-stage-mobile"
            data-active-trio-slide={activeTrioIndex}
            className={`relative w-full max-w-[356px] mx-auto flex-1 flex flex-col items-center justify-end overflow-hidden ${
              isRegionalGrowthExpanded ? 'min-h-[168px]' : 'min-h-0'
            }`}
          >
            <div className="relative flex-1 min-h-0 w-full h-full overflow-hidden">
              {HERO_COPY.heroTrioSlides.map((slide, idx) => {
                const isActive = idx === activeTrioIndex;
                return (
                  <picture
                    key={slide.id}
                    aria-hidden={!isActive}
                    className={`absolute inset-0 w-full h-full flex items-end justify-center transition-opacity ${
                      prefersReduced ? 'duration-0' : 'duration-500 ease-in-out'
                    } ${isActive ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'}`}
                  >
                    <source srcSet={slide.webp} type="image/webp" />
                    <img
                      src={slide.fallback}
                      alt={getLocalizedHeroText(slide.alt, currentLang)}
                      data-testid={idx === 0 ? 'hero-trio-image-mobile' : `hero-trio-image-mobile-${idx}`}
                      loading={idx === 0 || isActive ? 'eager' : 'lazy'}
                      decoding="async"
                      fetchPriority={idx === 0 ? 'high' : 'low'}
                      className="w-full h-full object-contain object-bottom mx-auto drop-shadow-[0_12px_20px_rgba(21,25,29,0.22)] transform-gpu"
                      style={{
                        maskImage:
                          'linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,1) 86%, rgba(0,0,0,0) 100%)',
                        WebkitMaskImage:
                          'linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,1) 86%, rgba(0,0,0,0) 100%)'
                      }}
                    />
                  </picture>
                );
              })}
            </div>
            <div className="relative z-20 -mt-2 mx-auto w-full px-2.5 py-1.5 rounded-xl bg-[#FFFDF8]/92 border border-[#E6DFD3] shadow-sm text-center shrink-0">
              <p
                data-testid="hero-trio-caption-mobile"
                className="text-[10px] min-[390px]:text-[10.5px] font-extrabold text-[#15191D] leading-snug transition-opacity duration-300"
              >
                {getLocalizedHeroText(activeTrioSlide.captionMobile, currentLang)}
              </p>
            </div>
          </div>

          {/* Lower Pillars (Mobile: 0% Transparent at Rest -> 40% Frosted Glass on Interaction) */}
          <div className="shrink-0 space-y-2 pb-1">
            <div className="grid grid-cols-2 gap-2 items-stretch">
              <div className={isRegionalGrowthExpanded ? 'col-span-2' : ''}>
                <HeroMotionCard
                  testId="mobile-hero-card-sabka-saath"
                  side="left"
                  variant="mobile"
                  eyebrow={getLocalizedHeroText(HERO_COPY.sabkaSaath.eyebrow, currentLang)}
                  headline={getLocalizedHeroText(HERO_COPY.sabkaSaath.headline, currentLang)}
                  body={getLocalizedHeroText(HERO_COPY.sabkaSaath.body, currentLang)}
                  eyebrowColorClass="text-[#0A4D30]"
                  barGradientClass="bg-gradient-to-r from-[#FF9933] to-[#126B45]"
                />
              </div>

              <div className={isRegionalGrowthExpanded ? 'col-span-2' : ''}>
                <HeroMotionCard
                  testId="mobile-hero-card-sabka-vikas"
                  side="right"
                  variant="mobile"
                  eyebrow={getLocalizedHeroText(HERO_COPY.sabkaVikas.eyebrow, currentLang)}
                  headline={getLocalizedHeroText(HERO_COPY.sabkaVikas.headline, currentLang)}
                  body={getLocalizedHeroText(HERO_COPY.sabkaVikas.body, currentLang)}
                  eyebrowColorClass="text-[#8F3A04]"
                  barGradientClass="bg-gradient-to-r from-[#126B45] to-[#FF9933]"
                  isExpanded={isRegionalGrowthExpanded}
                  onToggleExpand={() => setIsRegionalGrowthExpanded((prev) => !prev)}
                  expandLabel={pickLocalizedText(
                    REGIONAL_GROWTH_ACCORDION_LABELS.toggleExpand,
                    currentLang
                  )}
                  collapseLabel={pickLocalizedText(
                    REGIONAL_GROWTH_ACCORDION_LABELS.toggleCollapse,
                    currentLang
                  )}
                  expandedContent={
                    <RegionalGrowthAccordionBody currentLang={currentLang} variant="mobile" />
                  }
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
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
        </div>
      )}

      {/* ================================================================
          DESKTOP & TABLET 3-ZONE EDITORIAL HERO STAGE (md+)
         ================================================================ */}
      {isDesktopViewport && (
        <div
          className={`hidden md:flex bva-container relative z-10 pt-6 pb-8 lg:min-h-[calc(100svh-84px)] lg:py-7 flex-col justify-between ${
            isRegionalGrowthExpanded ? '' : 'lg:max-h-[820px]'
          }`}
        >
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
            {/* LEFT COLUMN (Desktop col 1-3): SABKA SAATH (Steady 50% frosted glass + scale & glowing border on hover) */}
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.55, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
              className="order-2 lg:order-1 lg:col-span-3 text-left flex flex-col justify-center lg:max-w-[258px] lg:mr-auto w-full"
            >
              <HeroMotionCard
                testId="hero-card-sabka-saath"
                headlineTestId="hero-sabka-saath"
                side="left"
                variant="desktop"
                align="left"
                eyebrow={getLocalizedHeroText(HERO_COPY.sabkaSaath.eyebrow, currentLang)}
                headline={getLocalizedHeroText(HERO_COPY.sabkaSaath.headline, currentLang)}
                body={getLocalizedHeroText(HERO_COPY.sabkaSaath.body, currentLang)}
                eyebrowColorClass="text-[#0A4D30]"
                barGradientClass="bg-gradient-to-r from-[#FF9933] via-[#E87722] to-[#126B45]"
                ambientPointerX={heroPointerX}
                ambientPointerY={heroPointerY}
              >
                <div className="hidden lg:flex flex-col gap-2">
                  <button
                    type="button"
                    data-testid="hero-cta-leadership"
                    onClick={() => scrollToNext('home-leadership')}
                    className="bjp-btn-primary text-[12px] px-3 py-2 !min-h-[38px] w-full justify-center whitespace-nowrap"
                  >
                    <span>{getLocalizedHeroText(HERO_COPY.primaryCta, currentLang)}</span>
                    <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  </button>
                </div>
              </HeroMotionCard>
            </motion.div>

            {/* CENTER STAGE (Desktop col 4-9): AUTO-ROTATING 3-PHOTO TRIO VISUAL (every 2.5s) */}
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 16, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}
              style={prefersReduced ? undefined : { y: trioParallaxY }}
              className="order-1 lg:order-2 lg:col-span-6 relative flex flex-col items-center justify-end"
            >
              <motion.div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-8 bottom-6 top-6 rounded-full blur-3xl opacity-45"
                style={{
                  x: prefersReduced ? 0 : heroStageGlowX,
                  y: prefersReduced ? 0 : heroStageGlowY,
                  background:
                    'radial-gradient(circle at 50% 45%, rgba(255, 153, 51, 0.26) 0%, rgba(18, 107, 69, 0.11) 52%, transparent 75%)'
                }}
              />

              <div
                data-testid="hero-trio-stage-desktop"
                data-active-trio-slide={activeTrioIndex}
                className="relative w-full max-w-[700px] mx-auto"
              >
                <div className="relative w-full aspect-[3/2] max-h-[420px] lg:max-h-[500px] mx-auto">
                  {HERO_COPY.heroTrioSlides.map((slide, idx) => {
                    const isActive = idx === activeTrioIndex;
                    return (
                      <picture
                        key={slide.id}
                        aria-hidden={!isActive}
                        className={`absolute inset-0 w-full h-full flex items-end justify-center transition-opacity ${
                          prefersReduced ? 'duration-0' : 'duration-500 ease-in-out'
                        } ${isActive ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'}`}
                      >
                        <source srcSet={slide.webp} type="image/webp" />
                        <img
                          src={slide.fallback}
                          alt={getLocalizedHeroText(slide.alt, currentLang)}
                          data-testid={idx === 0 ? 'hero-trio-image' : `hero-trio-image-${idx}`}
                          loading={idx === 0 || isActive ? 'eager' : 'lazy'}
                          decoding="async"
                          fetchPriority={idx === 0 ? 'high' : 'low'}
                          className="w-full h-full object-contain object-bottom mx-auto drop-shadow-[0_18px_28px_rgba(21,25,29,0.16)] transform-gpu"
                          style={{
                            maskImage:
                              'linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,1) 86%, rgba(0,0,0,0) 100%)',
                            WebkitMaskImage:
                              'linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,1) 86%, rgba(0,0,0,0) 100%)'
                          }}
                        />
                      </picture>
                    );
                  })}
                </div>

                <div className="relative z-20 -mt-5 mx-auto max-w-xl px-4 py-2 rounded-2xl bjp-glass-card text-center">
                  <p
                    data-testid="hero-trio-caption-desktop"
                    className="text-xs font-bold tracking-[0.02em] text-[#15191D] transition-opacity duration-300"
                  >
                    {getLocalizedHeroText(activeTrioSlide.captionDesktop, currentLang)}
                  </p>
                </div>
              </div>
            </motion.div>

            {/* RIGHT COLUMN (Desktop col 10-12): SABKA VIKAS (Steady 50% frosted glass + scale, color shift, glowing border & accordion) */}
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.55, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
              className={`order-3 lg:order-3 lg:col-span-3 text-left lg:text-right flex flex-col justify-center lg:ml-auto w-full transition-[max-width] duration-300 ${
                isRegionalGrowthExpanded ? 'lg:max-w-[300px]' : 'lg:max-w-[258px]'
              }`}
            >
              <HeroMotionCard
                testId="hero-card-sabka-vikas"
                headlineTestId="hero-sabka-vikas"
                side="right"
                variant="desktop"
                align="right"
                eyebrow={getLocalizedHeroText(HERO_COPY.sabkaVikas.eyebrow, currentLang)}
                headline={getLocalizedHeroText(HERO_COPY.sabkaVikas.headline, currentLang)}
                body={getLocalizedHeroText(HERO_COPY.sabkaVikas.body, currentLang)}
                eyebrowColorClass="text-[#8F3A04]"
                barGradientClass="bg-gradient-to-r from-[#126B45] via-[#E87722] to-[#FF9933]"
                ambientPointerX={heroPointerX}
                ambientPointerY={heroPointerY}
                isExpanded={isRegionalGrowthExpanded}
                onToggleExpand={() => setIsRegionalGrowthExpanded((prev) => !prev)}
                expandLabel={pickLocalizedText(
                  REGIONAL_GROWTH_ACCORDION_LABELS.toggleExpand,
                  currentLang
                )}
                collapseLabel={pickLocalizedText(
                  REGIONAL_GROWTH_ACCORDION_LABELS.toggleCollapse,
                  currentLang
                )}
                expandedContent={
                  <RegionalGrowthAccordionBody currentLang={currentLang} variant="desktop" />
                }
              >
                <div className="hidden lg:flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={() => scrollToNext('home-offices')}
                    className="bjp-btn-secondary text-[12px] px-3 py-2 !min-h-[38px] w-full justify-center whitespace-nowrap"
                  >
                    <MapPin className="w-3.5 h-3.5 text-[#126B45] shrink-0" aria-hidden="true" />
                    <span>{getLocalizedHeroText(HERO_COPY.secondaryCta, currentLang)}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollToNext('home-membership')}
                    className="bjp-btn-forest text-[12px] px-3 py-2 !min-h-[38px] w-full justify-center whitespace-nowrap"
                  >
                    <IdCard className="w-3.5 h-3.5 text-[#FF9933] shrink-0" aria-hidden="true" />
                    <span>{getLocalizedHeroText(HERO_COPY.membershipCta, currentLang)}</span>
                  </button>
                </div>
              </HeroMotionCard>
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
      )}
    </section>
  );
};
