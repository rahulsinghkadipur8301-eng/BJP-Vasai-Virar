import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { ArrowRight, ChevronLeft, ChevronRight, IdCard, Pause, Play, Users } from 'lucide-react';
import { Lang, RouteId } from '../data/dossier/types';
import { HERO_COPY, getLocalizedHeroText } from '../utils/heroConfig';
import {
  clampSlideIndex,
  computeSlideProgressPercent,
  resolveNextSlideIndex,
  resolveSwipeDirection,
  shouldSliderAutoplay
} from '../utils/sliderRules';

interface HeroProps {
  currentLang: Lang;
  onNavigate?: (route: RouteId, subTab?: string, originSectionId?: string) => void;
  onScrollToSection?: (sectionId: string) => void;
}

/**
 * Cinematic Single-Image Hero Slider for BJP Vasai Virar Palghar.
 * - Displays ONE principal verified photograph at a time (never a crowded multi-card wall).
 * - Smooth crossfade, subtle scaling, scroll-linked bidirectional parallax, and controlled 3D depth.
 * - Full controls: Prev/Next, progress indicators, touch swipe, keyboard arrows, and Pause/Play toggle.
 * - Compact above-the-fold framing on both mobile (320px–430px) and desktop (1280px–1920px).
 */
export const Hero: React.FC<HeroProps> = ({
  currentLang,
  onNavigate,
  onScrollToSection
}) => {
  const prefersReduced = Boolean(useReducedMotion());
  const slides = HERO_COPY.slides;
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [isUserPaused, setIsUserPaused] = useState<boolean>(false);
  const [isHovered, setIsHovered] = useState<boolean>(false);
  const [isFocusWithin, setIsFocusWithin] = useState<boolean>(false);
  const [isDocHidden, setIsDocHidden] = useState<boolean>(false);
  const [tilt, setTilt] = useState<{ rx: number; ry: number }>({ rx: 0, ry: 0 });
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const heroSectionRef = useRef<HTMLElement | null>(null);

  const { scrollYProgress } = useScroll({
    target: heroSectionRef,
    offset: ['start start', 'end start']
  });
  const heroImageParallaxY = useTransform(scrollYProgress, [0, 1], [0, -28]);

  const safeIndex = clampSlideIndex(activeIndex, slides.length);
  const activeSlide = slides[safeIndex];
  const progressPercent = computeSlideProgressPercent(safeIndex, slides.length);

  useEffect(() => {
    const onVis = () => setIsDocHidden(document.hidden);
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  // Preload all hero slide visuals so transitions render fully decoded without progressive pop-in
  useEffect(() => {
    slides.forEach((s) => {
      const pre = new window.Image();
      pre.src = s.image;
    });
  }, [slides]);

  const stepSlide = useCallback(
    (dir: 'next' | 'prev') => {
      setActiveIndex((prev) =>
        resolveNextSlideIndex({ currentIndex: prev, totalSlides: slides.length, direction: dir })
      );
    },
    [slides.length]
  );

  const canAutoplay = shouldSliderAutoplay({
    totalSlides: slides.length,
    prefersReducedMotion: prefersReduced,
    isUserPaused,
    isHovered,
    isFocusWithin,
    isDocumentHidden: isDocHidden,
    autoPlayMs: 6500
  });

  useEffect(() => {
    if (!canAutoplay) return;
    const timer = window.setInterval(() => {
      stepSlide('next');
    }, 6500);
    return () => window.clearInterval(timer);
  }, [canAutoplay, stepSlide]);

  const handleTouchStart = (e: React.TouchEvent) => {
    const touch = e.touches[0];
    if (!touch) return;
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    const touch = e.changedTouches[0];
    if (!start || !touch) return;
    const swipe = resolveSwipeDirection({
      deltaX: touch.clientX - start.x,
      deltaY: touch.clientY - start.y
    });
    if (swipe) {
      stepSlide(swipe);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReduced || e.pointerType !== 'mouse') return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rx: Number((-ny * 4).toFixed(2)),
      ry: Number((nx * 5).toFixed(2))
    });
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      stepSlide('next');
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      stepSlide('prev');
    }
  };

  const isPortrait = activeSlide.imageFit === 'portrait';

  return (
    <section
      ref={heroSectionRef}
      id="hero"
      aria-label={getLocalizedHeroText(HERO_COPY.headline, currentLang)}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => {
        setIsHovered(false);
        setTilt({ rx: 0, ry: 0 });
      }}
      onFocus={() => setIsFocusWithin(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setIsFocusWithin(false);
        }
      }}
      onKeyDown={handleKeyDown}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="relative w-full overflow-hidden bg-gradient-to-b from-[#FFF8F1] via-[#FAF9F5] to-[#FAF9F5] border-b border-[#E5E7EB]"
    >
      {/* Subtle Saffron & Emerald Atmosphere */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 68% 58% at 75% 24%, rgba(255,107,0,0.10) 0%, transparent 66%), radial-gradient(ellipse 45% 45% at 15% 88%, rgba(7,90,57,0.06) 0%, transparent 64%)'
        }}
      />

      <div className="bva-container relative z-10 py-4 sm:py-9 lg:py-11">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 lg:gap-9 items-center">
          {/* LEFT: Clean Institutional Copy + Synchronized Slide Context */}
          <div className="lg:col-span-6 space-y-3 sm:space-y-4 order-2 lg:order-1">
            <div className="space-y-1.5 sm:space-y-2">
              <p className="text-[11px] sm:text-xs font-extrabold uppercase tracking-[0.16em] text-[#B44300] font-display">
                {getLocalizedHeroText(HERO_COPY.eyebrow, currentLang)}
              </p>

              <h1
                data-testid="hero-headline"
                className="text-xl sm:text-4xl lg:text-[2.6rem] font-extrabold text-[#1E293B] tracking-tight leading-[1.15] font-marathi"
              >
                {getLocalizedHeroText(HERO_COPY.headline, currentLang)}
              </h1>

              <p className="text-xs sm:text-sm font-bold text-[#075A39] tracking-wide font-marathi">
                {getLocalizedHeroText(HERO_COPY.proposedIdentityLine, currentLang)}
              </p>
            </div>

            {/* Active Slide Feature Strip */}
            <div className="pt-2 border-t border-[#E5E7EB]/90 sm:min-h-[116px]">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={activeSlide.id}
                  initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -6 }}
                  transition={{ duration: prefersReduced ? 0.1 : 0.28, ease: [0.22, 1, 0.36, 1] }}
                  className="space-y-1 sm:space-y-1.5"
                >
                  <p className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-[#B44300] font-display">
                    {getLocalizedHeroText(activeSlide.tier, currentLang)}
                  </p>
                  <h2
                    data-testid="hero-active-slide-title"
                    className="text-base sm:text-xl font-extrabold text-[#1E293B] font-marathi leading-snug"
                  >
                    {getLocalizedHeroText(activeSlide.name, currentLang)}
                  </h2>
                  <p className="text-xs sm:text-sm text-[#475569] leading-relaxed font-marathi line-clamp-2 sm:line-clamp-none">
                    {getLocalizedHeroText(activeSlide.description, currentLang)}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Primary CTA Row */}
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                type="button"
                data-testid="hero-cta-membership"
                onClick={() => onScrollToSection?.('bva-membership')}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[46px] rounded-xl bg-[#FF6B00] hover:bg-[#B44300] text-white text-sm font-bold shadow-[0_8px_22px_rgba(255,107,0,0.28)] transition-colors cursor-pointer"
              >
                <IdCard className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{getLocalizedHeroText(HERO_COPY.primaryCta, currentLang)}</span>
                <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </button>

              <button
                type="button"
                data-testid="hero-cta-leadership"
                onClick={() => onNavigate?.(activeSlide.routeTarget, undefined, 'home-hero')}
                className="inline-flex items-center justify-center gap-2 px-4 py-3 min-h-[46px] rounded-xl bg-white hover:bg-[#FFF7ED] border border-[#E5E7EB] hover:border-[#FF6B00] text-[#1E293B] text-sm font-bold transition-colors cursor-pointer"
              >
                <Users className="w-4 h-4 text-[#075A39] shrink-0" aria-hidden="true" />
                <span>
                  {currentLang === 'mr'
                    ? 'सविस्तर पहा'
                    : currentLang === 'hi'
                    ? 'विस्तार से देखें'
                    : 'View Details'}
                </span>
              </button>
            </div>

            {/* Compact Scope Disclosure */}
            <p className="text-[11.5px] text-[#64748B] leading-relaxed font-marathi">
              {getLocalizedHeroText(HERO_COPY.disclosureShort, currentLang)}
            </p>
          </div>

          {/* RIGHT: Cinematic Single-Image Stage (1 Principal Slide at a Time) */}
          <div className="lg:col-span-6 order-1 lg:order-2">
            <div
              data-testid="hero-single-slider"
              role="region"
              aria-roledescription="carousel"
              aria-label="Featured BJP Vasai Virar Palghar Highlights"
              onPointerMove={handlePointerMove}
              onPointerLeave={() => setTilt({ rx: 0, ry: 0 })}
              className="rounded-2xl sm:rounded-3xl bg-white border border-[#F4D391]/80 shadow-[0_20px_50px_-24px_rgba(180,67,0,0.22)] overflow-hidden"
            >
              <div
                className={`relative w-full overflow-hidden ${
                  isPortrait
                    ? 'bg-gradient-to-br from-[#FFF4E8] via-[#FAF9F5] to-[#FEF3C7]/75'
                    : 'bg-[#1E293B]'
                } h-[205px] min-[390px]:h-[225px] sm:h-[360px] lg:h-[400px]`}
                style={{ perspective: prefersReduced ? 'none' : '1200px' }}
              >
                <motion.div
                  style={prefersReduced ? undefined : { y: heroImageParallaxY }}
                  animate={
                    prefersReduced
                      ? undefined
                      : { rotateX: tilt.rx, rotateY: tilt.ry }
                  }
                  transition={{ duration: 0.25, ease: 'easeOut' }}
                  className="w-full h-full relative"
                >
                  {slides.map((slide, idx) => {
                    const isActive = idx === safeIndex;
                    const slideIsPortrait = slide.imageFit === 'portrait';
                    return (
                      <motion.div
                        key={slide.id}
                        aria-hidden={!isActive}
                        initial={false}
                        animate={
                          prefersReduced
                            ? { opacity: isActive ? 1 : 0 }
                            : {
                                opacity: isActive ? 1 : 0,
                                scale: isActive ? 1 : 1.03
                              }
                        }
                        transition={
                          prefersReduced
                            ? { duration: 0.1 }
                            : { duration: 0.45, ease: [0.22, 1, 0.36, 1] }
                        }
                        className={`absolute inset-0 w-full h-full flex items-end justify-center ${
                          isActive ? 'z-10' : 'z-0 pointer-events-none'
                        }`}
                      >
                        {slideIsPortrait ? (
                          <div className="w-full h-full pt-4 px-5 flex items-end justify-center relative">
                            <img
                              src="/bjp_logo.svg"
                              alt=""
                              aria-hidden="true"
                              className="pointer-events-none select-none absolute top-4 right-5 w-20 h-20 opacity-[0.12] object-contain"
                            />
                            <img
                              src={slide.image}
                              alt={getLocalizedHeroText(slide.name, currentLang)}
                              fetchPriority={idx === 0 ? 'high' : 'auto'}
                              decoding="sync"
                              draggable={false}
                              className="h-full w-auto max-w-full object-contain object-bottom drop-shadow-[0_14px_24px_rgba(17,24,39,0.16)] select-none"
                            />
                          </div>
                        ) : (
                          <img
                            src={slide.image}
                            alt={getLocalizedHeroText(slide.name, currentLang)}
                            fetchPriority="auto"
                            decoding="sync"
                            draggable={false}
                            className="w-full h-full object-cover object-center select-none"
                          />
                        )}
                      </motion.div>
                    );
                  })}

                  {/* Verified Source Attribution Strip */}
                  <div
                    className={`absolute inset-x-0 bottom-0 z-20 px-4 py-2 flex items-center justify-between gap-2 text-[11px] font-medium ${
                      isPortrait
                        ? 'bg-gradient-to-t from-white/95 via-white/80 to-transparent text-[#475569]'
                        : 'bg-gradient-to-t from-black/75 via-black/35 to-transparent text-white/90'
                    }`}
                  >
                    <span className="truncate">{activeSlide.sourceAttribution}</span>
                    <span className="font-mono font-bold tabular-nums shrink-0">
                      {String(safeIndex + 1).padStart(2, '0')} /{' '}
                      {String(slides.length).padStart(2, '0')}
                    </span>
                  </div>
                </motion.div>
              </div>

              {/* Clean Slider Controls Footer */}
              <div className="px-4 py-3 bg-white border-t border-[#E5E7EB] space-y-2.5">
                <div className="h-1 w-full rounded-full bg-[#E5E7EB] overflow-hidden" aria-hidden="true">
                  <div
                    className="h-full bg-[#FF6B00] transition-all duration-300"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>

                <div className="flex items-center justify-between gap-2">
                  <div
                    className="flex items-center gap-1.5"
                    role="tablist"
                    aria-label="Hero slide selection"
                  >
                    {slides.map((slide, idx) => {
                      const active = idx === safeIndex;
                      return (
                        <button
                          key={slide.id}
                          type="button"
                          role="tab"
                          data-testid={`hero-slide-dot-${idx}`}
                          aria-selected={active}
                          aria-label={getLocalizedHeroText(slide.name, currentLang)}
                          onClick={() => {
                            setActiveIndex(idx);
                          }}
                          className={`h-2.5 rounded-full transition-all cursor-pointer ${
                            active ? 'w-7 bg-[#FF6B00]' : 'w-2.5 bg-[#CBD5E1] hover:bg-[#94A3B8]'
                          }`}
                        />
                      );
                    })}
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      data-testid="hero-slide-prev"
                      onClick={() => stepSlide('prev')}
                      aria-label={
                        currentLang === 'mr'
                          ? 'मागील स्लाइड'
                          : currentLang === 'hi'
                          ? 'पिछली स्लाइड'
                          : 'Previous slide'
                      }
                      className="w-10 h-10 rounded-xl border border-[#E5E7EB] bg-[#FAF9F5] hover:bg-[#FFF7ED] hover:border-[#FF6B00] text-[#1E293B] flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                    </button>

                    <button
                      type="button"
                      data-testid="hero-slide-pause"
                      onClick={() => setIsUserPaused((p) => !p)}
                      aria-pressed={isUserPaused}
                      aria-label={
                        isUserPaused
                          ? currentLang === 'mr'
                            ? 'स्लायडर सुरू करा'
                            : currentLang === 'hi'
                            ? 'स्लाइडर चलाएँ'
                            : 'Play hero slideshow'
                          : currentLang === 'mr'
                          ? 'स्लायडर थांबवा'
                          : currentLang === 'hi'
                          ? 'स्लाइडर रोकें'
                          : 'Pause hero slideshow'
                      }
                      className="w-10 h-10 rounded-xl border border-[#E5E7EB] bg-[#FAF9F5] hover:bg-[#FFF7ED] hover:border-[#FF6B00] text-[#1E293B] flex items-center justify-center transition-colors cursor-pointer"
                    >
                      {isUserPaused || prefersReduced ? (
                        <Play className="w-3.5 h-3.5" aria-hidden="true" />
                      ) : (
                        <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                    </button>

                    <button
                      type="button"
                      data-testid="hero-slide-next"
                      onClick={() => stepSlide('next')}
                      aria-label={
                        currentLang === 'mr'
                          ? 'पुढील स्लाइड'
                          : currentLang === 'hi'
                          ? 'अगली स्लाइड'
                          : 'Next slide'
                      }
                      className="w-10 h-10 rounded-xl border border-[#E5E7EB] bg-[#FAF9F5] hover:bg-[#FFF7ED] hover:border-[#FF6B00] text-[#1E293B] flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
