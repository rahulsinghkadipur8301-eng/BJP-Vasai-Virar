import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { Lang, LocalizedText, t } from '../../data/dossier/types';
import {
  clampSlideIndex,
  computeSlideProgressPercent,
  resolveNextSlideIndex,
  resolveSwipeDirection,
  shouldSliderAutoplay
} from '../../utils/sliderRules';

export interface VisualSliderItem {
  id: string;
  image: string;
  imageAlt: LocalizedText;
  imageFit?: 'cover' | 'portrait';
  eyebrow: LocalizedText;
  title: LocalizedText;
  subtitle?: LocalizedText;
  locationOrMeta?: LocalizedText;
  description: LocalizedText;
  facts?: Array<{ label: LocalizedText; value: LocalizedText }>;
  sourceAttribution: string;
  ctaLabel?: LocalizedText;
  onCtaClick?: () => void;
}

export interface SingleImageSliderProps {
  items: VisualSliderItem[];
  currentLang: Lang;
  autoPlayMs?: number;
  ariaLabel: string;
  testId?: string;
  viewAllLabel?: LocalizedText;
  onViewAllClick?: () => void;
  imagePosition?: 'left' | 'right';
}

/**
 * Reusable Apple-inspired single-image visual showcase slider.
 * Displays strictly ONE principal verified photograph and its synchronized
 * factual information at a time — supporting crossfade, subtle scale, controlled
 * 3D depth on desktop hover, swipe gestures, keyboard navigation, progress bar,
 * and an accessible Pause/Play toggle.
 */
export const SingleImageSlider: React.FC<SingleImageSliderProps> = ({
  items,
  currentLang,
  autoPlayMs = 6800,
  ariaLabel,
  testId,
  viewAllLabel,
  onViewAllClick,
  imagePosition = 'left'
}) => {
  const prefersReduced = Boolean(useReducedMotion());
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [isUserPaused, setIsUserPaused] = useState<boolean>(false);
  const [isHovered, setIsHovered] = useState<boolean>(false);
  const [isFocusWithin, setIsFocusWithin] = useState<boolean>(false);
  const [isDocHidden, setIsDocHidden] = useState<boolean>(false);
  const [tilt, setTilt] = useState<{ rx: number; ry: number }>({ rx: 0, ry: 0 });
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const safeIndex = clampSlideIndex(activeIndex, items.length);
  const activeItem = items[safeIndex];

  useEffect(() => {
    const onVis = () => setIsDocHidden(document.hidden);
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  useEffect(() => {
    if (items.length <= 1) return;
    const nextIdx = resolveNextSlideIndex({
      currentIndex: safeIndex,
      totalSlides: items.length,
      direction: 'next'
    });
    const nextItem = items[nextIdx];
    if (nextItem?.image) {
      const pre = new window.Image();
      pre.src = nextItem.image;
    }
  }, [items, safeIndex]);

  const stepSlide = useCallback(
    (dir: 'next' | 'prev') => {
      setDirection(dir === 'next' ? 1 : -1);
      setActiveIndex((prev) =>
        resolveNextSlideIndex({ currentIndex: prev, totalSlides: items.length, direction: dir })
      );
    },
    [items.length]
  );

  const jumpToSlide = (targetIdx: number) => {
    const clamped = clampSlideIndex(targetIdx, items.length);
    setDirection(clamped >= safeIndex ? 1 : -1);
    setActiveIndex(clamped);
  };

  const canAutoplay = shouldSliderAutoplay({
    totalSlides: items.length,
    prefersReducedMotion: prefersReduced,
    isUserPaused,
    isHovered,
    isFocusWithin,
    isDocumentHidden: isDocHidden,
    autoPlayMs
  });

  useEffect(() => {
    if (!canAutoplay) return;
    const timer = window.setInterval(() => {
      stepSlide('next');
    }, autoPlayMs);
    return () => window.clearInterval(timer);
  }, [canAutoplay, autoPlayMs, stepSlide]);

  if (!activeItem) return null;

  const isPortrait = activeItem.imageFit === 'portrait';
  const progressPercent = computeSlideProgressPercent(safeIndex, items.length);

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
      rx: Number((-ny * 3.5).toFixed(2)),
      ry: Number((nx * 4.5).toFixed(2))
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

  const pauseLabel =
    currentLang === 'mr'
      ? isUserPaused
        ? 'स्लायडर सुरू करा'
        : 'स्लायडर थांबवा'
      : currentLang === 'hi'
      ? isUserPaused
        ? 'स्लाइडर चलाएँ'
        : 'स्लाइडर रोकें'
      : isUserPaused
      ? 'Play slides'
      : 'Pause slides';

  return (
    <div
      data-testid={testId}
      role="region"
      aria-roledescription="carousel"
      aria-label={ariaLabel}
      tabIndex={0}
      onKeyDown={handleKeyDown}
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
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="rounded-2xl sm:rounded-3xl bg-white border border-[#E5E7EB] shadow-[0_14px_40px_-20px_rgba(17,24,39,0.12)] overflow-hidden focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B00]"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
        {/* Principal Single Photograph Stage */}
        <div
          onPointerMove={handlePointerMove}
          onPointerLeave={() => setTilt({ rx: 0, ry: 0 })}
          className={`relative lg:col-span-7 overflow-hidden ${
            imagePosition === 'right' ? 'lg:order-2' : 'lg:order-1'
          } ${
            isPortrait
              ? 'bg-gradient-to-br from-[#FFF7ED] via-[#FAF9F5] to-[#FEF3C7]/60'
              : 'bg-[#1E293B]'
          } aspect-[16/10] sm:aspect-[16/9] lg:aspect-auto lg:min-h-[380px]`}
          style={{ perspective: prefersReduced ? 'none' : '1200px' }}
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={activeItem.id}
              initial={
                prefersReduced
                  ? { opacity: 1 }
                  : { opacity: 0, scale: 1.03, x: direction * 20 }
              }
              animate={
                prefersReduced
                  ? { opacity: 1 }
                  : {
                      opacity: 1,
                      scale: 1,
                      x: 0,
                      rotateX: tilt.rx,
                      rotateY: tilt.ry
                    }
              }
              exit={
                prefersReduced
                  ? { opacity: 0 }
                  : { opacity: 0, scale: 0.985, x: -direction * 16 }
              }
              transition={
                prefersReduced
                  ? { duration: 0.12 }
                  : { duration: 0.48, ease: [0.22, 1, 0.36, 1] }
              }
              className="w-full h-full flex items-end justify-center relative"
            >
              {isPortrait ? (
                <div className="w-full h-full pt-5 px-6 flex items-end justify-center relative">
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#FF6B00]/10 to-transparent pointer-events-none"
                  />
                  <img
                    src={activeItem.image}
                    alt={t(activeItem.imageAlt, currentLang)}
                    loading="lazy"
                    decoding="async"
                    className="max-h-full max-w-full w-auto h-full object-contain object-bottom drop-shadow-[0_14px_24px_rgba(17,24,39,0.14)] select-none"
                    draggable={false}
                  />
                </div>
              ) : (
                <img
                  src={activeItem.image}
                  alt={t(activeItem.imageAlt, currentLang)}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover object-center select-none"
                  draggable={false}
                />
              )}

              {/* Subtle bottom gradient + source attribution */}
              <div
                className={`absolute inset-x-0 bottom-0 px-4 py-2.5 flex items-center justify-between gap-2 text-[11px] font-medium ${
                  isPortrait
                    ? 'bg-gradient-to-t from-white/95 via-white/75 to-transparent text-[#475569]'
                    : 'bg-gradient-to-t from-black/75 via-black/35 to-transparent text-white/90'
                }`}
              >
                <span className="truncate">{activeItem.sourceAttribution}</span>
                <span className="font-mono font-bold tabular-nums shrink-0">
                  {String(safeIndex + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}
                </span>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Synchronized Information Panel */}
        <div
          className={`lg:col-span-5 p-5 sm:p-7 lg:p-8 flex flex-col justify-between gap-5 ${
            imagePosition === 'right' ? 'lg:order-1' : 'lg:order-2'
          }`}
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={`${activeItem.id}-copy`}
              initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
              transition={{ duration: prefersReduced ? 0.1 : 0.34, ease: [0.22, 1, 0.36, 1] }}
              className="space-y-3"
            >
              <p className="text-[11px] font-extrabold uppercase tracking-[0.15em] text-[#B44300] font-display">
                {t(activeItem.eyebrow, currentLang)}
              </p>

              <h3 className="text-xl sm:text-2xl font-extrabold text-[#1E293B] leading-snug font-marathi">
                {t(activeItem.title, currentLang)}
              </h3>

              {activeItem.subtitle && (
                <p className="text-xs sm:text-sm font-bold text-[#075A39] font-marathi">
                  {t(activeItem.subtitle, currentLang)}
                </p>
              )}

              {activeItem.locationOrMeta && (
                <p className="text-xs font-semibold text-[#64748B] font-marathi">
                  {t(activeItem.locationOrMeta, currentLang)}
                </p>
              )}

              <p className="text-sm sm:text-[15px] text-[#334155] leading-relaxed font-marathi">
                {t(activeItem.description, currentLang)}
              </p>

              {activeItem.facts && activeItem.facts.length > 0 && (
                <dl className="pt-2 grid grid-cols-2 gap-3 border-t border-[#E5E7EB]">
                  {activeItem.facts.slice(0, 2).map((fact, idx) => (
                    <div key={idx} className="min-w-0">
                      <dt className="text-[10.5px] font-bold uppercase tracking-wider text-[#64748B] font-display">
                        {t(fact.label, currentLang)}
                      </dt>
                      <dd className="text-xs sm:text-[13px] font-extrabold text-[#1E293B] font-marathi mt-0.5 leading-snug">
                        {t(fact.value, currentLang)}
                      </dd>
                    </div>
                  ))}
                </dl>
              )}
            </motion.div>
          </AnimatePresence>

          {/* Actions + Accessible Controls */}
          <div className="space-y-4 pt-3 border-t border-[#E5E7EB]">
            <div className="flex flex-wrap items-center gap-2.5">
              {activeItem.onCtaClick && (
                <button
                  type="button"
                  onClick={activeItem.onCtaClick}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl bg-[#FF6B00] hover:bg-[#B44300] text-white text-xs sm:text-sm font-bold transition-colors cursor-pointer"
                >
                  <span>
                    {activeItem.ctaLabel
                      ? t(activeItem.ctaLabel, currentLang)
                      : currentLang === 'mr'
                      ? 'सविस्तर पहा'
                      : currentLang === 'hi'
                      ? 'विस्तार से देखें'
                      : 'View Details'}
                  </span>
                  <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                </button>
              )}

              {onViewAllClick && viewAllLabel && (
                <button
                  type="button"
                  onClick={onViewAllClick}
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 min-h-[44px] rounded-xl border border-[#E5E7EB] bg-[#FAF9F5] hover:border-[#FF6B00] text-[#1E293B] hover:text-[#B44300] text-xs sm:text-sm font-bold transition-colors cursor-pointer"
                >
                  <span>{t(viewAllLabel, currentLang)}</span>
                </button>
              )}
            </div>

            {items.length > 1 && (
              <div className="space-y-2.5">
                {/* Subtle progress bar */}
                <div className="h-1 w-full rounded-full bg-[#E5E7EB] overflow-hidden" aria-hidden="true">
                  <div
                    className="h-full bg-[#FF6B00] transition-all duration-300"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>

                <div className="flex items-center justify-between gap-2">
                  {/* Slide indicator buttons */}
                  <div className="flex items-center gap-1.5" role="tablist" aria-label={ariaLabel}>
                    {items.map((slide, idx) => {
                      const active = idx === safeIndex;
                      return (
                        <button
                          key={slide.id}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          aria-label={`${idx + 1}: ${t(slide.title, currentLang)}`}
                          onClick={() => jumpToSlide(idx)}
                          className={`h-2.5 rounded-full transition-all cursor-pointer ${
                            active ? 'w-7 bg-[#FF6B00]' : 'w-2.5 bg-[#CBD5E1] hover:bg-[#94A3B8]'
                          }`}
                        />
                      );
                    })}
                  </div>

                  {/* Prev / Pause-Play / Next */}
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => stepSlide('prev')}
                      aria-label={
                        currentLang === 'mr'
                          ? 'मागील स्लाइड'
                          : currentLang === 'hi'
                          ? 'पिछली स्लाइड'
                          : 'Previous slide'
                      }
                      className="w-10 h-10 rounded-xl border border-[#E5E7EB] bg-white hover:bg-[#FFF7ED] hover:border-[#FF6B00] text-[#1E293B] flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                    </button>

                    <button
                      type="button"
                      onClick={() => setIsUserPaused((p) => !p)}
                      aria-label={pauseLabel}
                      aria-pressed={isUserPaused}
                      className="w-10 h-10 rounded-xl border border-[#E5E7EB] bg-white hover:bg-[#FFF7ED] hover:border-[#FF6B00] text-[#1E293B] flex items-center justify-center transition-colors cursor-pointer"
                    >
                      {isUserPaused || prefersReduced ? (
                        <Play className="w-3.5 h-3.5" aria-hidden="true" />
                      ) : (
                        <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => stepSlide('next')}
                      aria-label={
                        currentLang === 'mr'
                          ? 'पुढील स्लाइड'
                          : currentLang === 'hi'
                          ? 'अगली स्लाइड'
                          : 'Next slide'
                      }
                      className="w-10 h-10 rounded-xl border border-[#E5E7EB] bg-white hover:bg-[#FFF7ED] hover:border-[#FF6B00] text-[#1E293B] flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
