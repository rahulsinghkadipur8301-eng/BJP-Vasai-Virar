import React, { useCallback, useEffect, useId, useRef } from 'react';
import {
  AnimatePresence,
  motion,
  MotionValue,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform
} from 'motion/react';
import { ChevronDown } from 'lucide-react';
import {
  computeAmbientCardTilt,
  computeCardTilt3D,
  computeLayerParallax,
  computePointerNormalized
} from '../utils/heroMotionMath';

export interface HeroMotionCardProps {
  testId: string;
  headlineTestId?: string;
  side: 'left' | 'right';
  variant: 'desktop' | 'mobile';
  eyebrow: string;
  headline: string;
  body: string;
  eyebrowColorClass: string;
  barGradientClass: string;
  align?: 'left' | 'right';
  ambientPointerX?: MotionValue<number>;
  ambientPointerY?: MotionValue<number>;
  isExpanded?: boolean;
  onToggleExpand?: () => void;
  expandLabel?: string;
  collapseLabel?: string;
  expandedContent?: React.ReactNode;
  children?: React.ReactNode;
}

const SPRING_TILT_CONFIG = { stiffness: 240, damping: 22, mass: 0.62 };
const SPRING_SHIFT_CONFIG = { stiffness: 210, damping: 24, mass: 0.7 };
const SPRING_SCALE_CONFIG = { stiffness: 260, damping: 24, mass: 0.55 };

/**
 * Broadcast-grade mouse-tracking 3D glass motion card:
 * - Mobile (`--mobile`): rests at 0% transparent glass (`rgba(255,253,248,0)`) and smoothly
 *   transitions to 40% frosted glass on touch/hover, keeping all text 100% opaque.
 * - Desktop (`--desktop`): steady 50% frosted glass (`rgba(255,253,248,0.5)`) with smooth scale
 *   animation, 3D tilt, and interactive glowing perimeter border on hover.
 * - Tracks both direct pointer coordinates and ambient hero-stage cursor motion via GPU springs
 *   with zero 60Hz React state updates.
 * - Drives cursor-tracked 1.5px prismatic rim lighting, directional glass specular sheen,
 *   multi-depth Z-axis parallax, kinetic saffron-emerald bar tracking, and radiant letter-by-letter
 *   text illumination.
 */
export const HeroMotionCard: React.FC<HeroMotionCardProps> = ({
  testId,
  headlineTestId,
  side,
  variant,
  eyebrow,
  headline,
  body,
  eyebrowColorClass,
  barGradientClass,
  align = 'left',
  ambientPointerX,
  ambientPointerY,
  isExpanded = false,
  onToggleExpand,
  expandLabel,
  collapseLabel,
  expandedContent,
  children
}) => {
  const prefersReduced = Boolean(useReducedMotion());
  const cardRef = useRef<HTMLDivElement | null>(null);
  const isHoveredRef = useRef(false);
  const accordionPanelId = useId();
  const hasAccordion = Boolean(onToggleExpand && expandedContent);

  const isDesktop = variant === 'desktop';
  const maxTilt = isDesktop ? 9.5 : 5.5;
  const maxShift = isDesktop ? 6.5 : 3;

  // Raw motion values updated directly from pointer events (zero React re-renders)
  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);
  const rawTranslateX = useMotionValue(0);
  const rawTranslateY = useMotionValue(0);
  const rawScale = useMotionValue(1);

  // Inner depth parallax raw values
  const rawTextX = useMotionValue(0);
  const rawTextY = useMotionValue(0);
  const rawHeadlineX = useMotionValue(0);
  const rawHeadlineY = useMotionValue(0);
  const rawBarScaleX = useMotionValue(1);

  // Physics springs
  const rotateX = useSpring(rawRotateX, SPRING_TILT_CONFIG);
  const rotateY = useSpring(rawRotateY, SPRING_TILT_CONFIG);
  const translateX = useSpring(rawTranslateX, SPRING_SHIFT_CONFIG);
  const translateY = useSpring(rawTranslateY, SPRING_SHIFT_CONFIG);
  const scale = useSpring(rawScale, SPRING_SCALE_CONFIG);

  const textX = useSpring(rawTextX, SPRING_SHIFT_CONFIG);
  const textY = useSpring(rawTextY, SPRING_SHIFT_CONFIG);
  const headlineX = useSpring(rawHeadlineX, SPRING_SHIFT_CONFIG);
  const headlineY = useSpring(rawHeadlineY, SPRING_SHIFT_CONFIG);
  const barScaleX = useSpring(rawBarScaleX, SPRING_SCALE_CONFIG);

  // Subtle floating shadow offset opposite to tilt for transparent card edges
  const dropShadow = useTransform([rotateX, rotateY], ([rx, ry]: number[]) => {
    const sx = (-ry * 1.2).toFixed(1);
    const sy = (rx * 1.2 + 16).toFixed(1);
    return `${sx}px ${sy}px 38px -18px rgba(21, 25, 29, 0.10), inset 0 1px 0 rgba(255, 255, 255, 0.32)`;
  });

  // Subscribe to hero-level ambient mouse coordinates on desktop so cards respond smoothly
  useEffect(() => {
    if (prefersReduced || !isDesktop || !ambientPointerX || !ambientPointerY) return;

    const applyAmbient = () => {
      if (isHoveredRef.current) return;
      const hx = ambientPointerX.get();
      const hy = ambientPointerY.get();
      const ambient = computeAmbientCardTilt(hx, hy, side);
      rawRotateX.set(ambient.rotateX);
      rawRotateY.set(ambient.rotateY);
      rawTranslateX.set(ambient.translateX);
      rawTranslateY.set(ambient.translateY);

      const subtleLayer = computeLayerParallax(hx, hy, 0.35);
      rawHeadlineX.set(subtleLayer.x);
      rawHeadlineY.set(subtleLayer.y);
      rawTextX.set(subtleLayer.x * 0.55);
      rawTextY.set(subtleLayer.y * 0.55);
    };

    const unsubX = ambientPointerX.on('change', applyAmbient);
    const unsubY = ambientPointerY.on('change', applyAmbient);
    return () => {
      unsubX();
      unsubY();
    };
  }, [
    prefersReduced,
    isDesktop,
    ambientPointerX,
    ambientPointerY,
    side,
    rawRotateX,
    rawRotateY,
    rawTranslateX,
    rawTranslateY,
    rawHeadlineX,
    rawHeadlineY,
    rawTextX,
    rawTextY
  ]);

  const updatePointerVisuals = useCallback(
    (clientX: number, clientY: number) => {
      const el = cardRef.current;
      if (!el || prefersReduced) return;

      const rect = el.getBoundingClientRect();
      const ptr = computePointerNormalized(clientX, clientY, rect);
      const tilt = computeCardTilt3D(ptr.nx, ptr.ny, maxTilt, maxShift);
      const headParallax = computeLayerParallax(ptr.nx, ptr.ny, isDesktop ? 1.15 : 0.5);
      const bodyParallax = computeLayerParallax(ptr.nx, ptr.ny, isDesktop ? 0.55 : 0.25);

      rawRotateX.set(tilt.rotateX);
      rawRotateY.set(tilt.rotateY);
      rawTranslateX.set(tilt.translateX);
      rawTranslateY.set(tilt.translateY);
      rawScale.set(isDesktop ? 1.03 : 1.018);

      rawHeadlineX.set(headParallax.x);
      rawHeadlineY.set(headParallax.y);
      rawTextX.set(bodyParallax.x);
      rawTextY.set(bodyParallax.y);
      rawBarScaleX.set(isDesktop ? 1.55 : 1.35);

      // Update CSS custom properties directly on DOM node (zero React re-render overhead)
      el.style.setProperty('--mx', `${ptr.px.toFixed(1)}%`);
      el.style.setProperty('--my', `${ptr.py.toFixed(1)}%`);
      el.style.setProperty('--hl-x', `${ptr.px.toFixed(1)}%`);
      el.style.setProperty('--hl-y', `${ptr.py.toFixed(1)}%`);
      el.style.setProperty('--glare-angle', `${tilt.glareAngle}deg`);
      el.style.setProperty('--spot-alpha', '1');
      el.setAttribute('data-tilt-active', 'true');
    },
    [
      prefersReduced,
      maxTilt,
      maxShift,
      isDesktop,
      rawRotateX,
      rawRotateY,
      rawTranslateX,
      rawTranslateY,
      rawScale,
      rawHeadlineX,
      rawHeadlineY,
      rawTextX,
      rawTextY,
      rawBarScaleX
    ]
  );

  const handlePointerEnter = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      isHoveredRef.current = true;
      cardRef.current?.setAttribute('data-tilt-active', 'true');
      updatePointerVisuals(e.clientX, e.clientY);
    },
    [updatePointerVisuals]
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      isHoveredRef.current = true;
      updatePointerVisuals(e.clientX, e.clientY);
    },
    [updatePointerVisuals]
  );

  const handlePointerLeave = useCallback(() => {
    isHoveredRef.current = false;
    const el = cardRef.current;

    if (el) {
      el.style.setProperty('--spot-alpha', '0');
      el.setAttribute('data-tilt-active', 'false');
    }

    if (prefersReduced) return;

    // Return smoothly to ambient orientation (or neutral on mobile)
    if (isDesktop && ambientPointerX && ambientPointerY) {
      const ambient = computeAmbientCardTilt(
        ambientPointerX.get(),
        ambientPointerY.get(),
        side
      );
      rawRotateX.set(ambient.rotateX);
      rawRotateY.set(ambient.rotateY);
      rawTranslateX.set(ambient.translateX);
      rawTranslateY.set(ambient.translateY);
    } else {
      rawRotateX.set(0);
      rawRotateY.set(0);
      rawTranslateX.set(0);
      rawTranslateY.set(0);
    }

    rawScale.set(1);
    rawHeadlineX.set(0);
    rawHeadlineY.set(0);
    rawTextX.set(0);
    rawTextY.set(0);
    rawBarScaleX.set(1);
  }, [
    prefersReduced,
    isDesktop,
    ambientPointerX,
    ambientPointerY,
    side,
    rawRotateX,
    rawRotateY,
    rawTranslateX,
    rawTranslateY,
    rawScale,
    rawHeadlineX,
    rawHeadlineY,
    rawTextX,
    rawTextY,
    rawBarScaleX
  ]);

  const isRightAligned = align === 'right';

  return (
    <div className={`[perspective:1100px] w-full ${isDesktop ? 'h-full' : 'h-full'}`}>
      <motion.div
        ref={cardRef}
        data-testid={testId}
        data-tilt-active="false"
        data-expanded={isExpanded ? 'true' : 'false'}
        onPointerEnter={handlePointerEnter}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        onPointerCancel={handlePointerLeave}
        onClick={
          hasAccordion
            ? (e) => {
                const target = e.target as HTMLElement | null;
                if (target?.closest('button, a, [data-accordion-ignore="true"]')) return;
                onToggleExpand?.();
              }
            : undefined
        }
        style={
          prefersReduced
            ? undefined
            : {
                rotateX,
                rotateY,
                x: translateX,
                y: translateY,
                scale,
                boxShadow: dropShadow
              }
        }
        className={`bjp-motion-card-shell group relative h-full flex flex-col overflow-hidden ${
          hasAccordion ? 'cursor-pointer' : ''
        } ${
          isDesktop
            ? 'bjp-motion-card-shell--desktop rounded-[24px] p-[20px] xl:p-[22px] shadow-[0_18px_42px_-18px_rgba(21,25,29,0.16),0_6px_18px_-10px_rgba(21,25,29,0.08),inset_0_1px_0_rgba(255,255,255,0.68)]'
            : 'bjp-motion-card-shell--mobile rounded-[18px] p-2.5 shadow-[0_10px_26px_-15px_rgba(21,25,29,0.12),inset_0_1px_0_rgba(255,255,255,0.38)]'
        }`}
      >
        {/* 1. Ambient Architectural Rim Sweep */}
        {!prefersReduced && <div aria-hidden="true" className="bjp-motion-card-rim-ambient" />}

        {/* 2. Cursor-Tracked Prismatic 2px Perimeter Rim Light & Interactive Hover Glow */}
        <div aria-hidden="true" className="bjp-motion-card-rim" />
        <div aria-hidden="true" className="bjp-motion-card-outer-glow" />

        {/* 3. Saffron-to-Emerald Color Shift Tint + Directional Specular Optical Glass Glint */}
        <div aria-hidden="true" className="bjp-motion-card-color-tint" />
        <div aria-hidden="true" className="bjp-motion-card-specular" />

        {/* 4. Subtle L-Shaped Architectural Accents: 1.5px thick, bright glowing on hover */}
        <span
          aria-hidden="true"
          data-testid={`${testId}-accent-tl`}
          className={`pointer-events-none absolute border-t-[1.5px] border-l-[1.5px] border-[#FF9933] opacity-50 group-hover:opacity-100 group-hover:drop-shadow-[0_0_6px_rgba(255,153,51,0.75)] rounded-tl-[2px] transition-all duration-200 ${
            isDesktop
              ? 'top-[12px] left-[12px] w-[18px] h-[18px]'
              : 'top-[7px] left-[7px] w-[12px] h-[12px]'
          }`}
        />
        <span
          aria-hidden="true"
          data-testid={`${testId}-accent-br`}
          className={`pointer-events-none absolute border-b-[1.5px] border-r-[1.5px] border-[#126B45] opacity-50 group-hover:opacity-100 group-hover:drop-shadow-[0_0_6px_rgba(18,107,69,0.7)] rounded-br-[2px] transition-all duration-200 ${
            isDesktop
              ? 'bottom-[12px] right-[12px] w-[18px] h-[18px]'
              : 'bottom-[7px] right-[7px] w-[12px] h-[12px]'
          }`}
        />

        {/* 5. Multi-Depth 3D Foreground Content (Compact spacing, crisp typography & balanced alignment) */}
        <div className="relative z-10 flex-1 flex flex-col justify-between h-full [transform-style:preserve-3d]">
          <div>
            {/* Eyebrow Layer */}
            <motion.div
              style={prefersReduced ? undefined : { x: textX, y: textY, translateZ: 18 }}
              className={`inline-flex items-center gap-1.5 ${
                isRightAligned ? 'lg:justify-end lg:w-full' : ''
              }`}
            >
              <p
                className={`font-extrabold uppercase transition-all duration-200 ${eyebrowColorClass} ${
                  isDesktop
                    ? 'text-[10px] tracking-[0.14em] group-hover:tracking-[0.16em] [text-shadow:0_1px_6px_rgba(255,253,248,0.98),0_0_3px_rgba(255,253,248,0.95)]'
                    : 'text-[8px] tracking-[0.1em] leading-tight [text-shadow:0_1px_6px_rgba(255,253,248,0.98),0_0_2px_rgba(255,253,248,0.95)]'
                }`}
              >
                {eyebrow}
              </p>
            </motion.div>

            {/* Headline Layer with Dual-Pass Cursor-Tracked Luminous Highlight + Idle Editorial Sheen */}
            <motion.div
              style={prefersReduced ? undefined : { x: headlineX, y: headlineY, translateZ: 34 }}
              className="relative"
            >
              <h2
                data-testid={headlineTestId}
                className={`relative font-display font-extrabold text-[#11161A] transition-transform duration-200 ${
                  isDesktop
                    ? 'mt-1 text-[1.58rem] xl:text-[1.74rem] tracking-[-0.03em] leading-[1.08]'
                    : 'mt-0.5 text-[13.5px] leading-tight'
                }`}
              >
                {/* Crisp 100% opaque deep-charcoal base typography */}
                <span className="relative z-0 [text-shadow:0_1px_7px_rgba(255,253,248,0.98),0_0_3px_rgba(255,253,248,0.95)]">
                  {headline}
                </span>

                {/* Continuous refined saffron-emerald editorial sweep (at rest) */}
                {!prefersReduced && (
                  <span
                    aria-hidden="true"
                    className="bjp-headline-idle-shimmer pointer-events-none select-none absolute inset-0 z-10 opacity-85 group-hover:opacity-0 transition-opacity duration-200"
                  >
                    {headline}
                  </span>
                )}

                {/* Live cursor-tracked high-contrast saffron-amber-emerald optical text spotlight */}
                {!prefersReduced && (
                  <span
                    aria-hidden="true"
                    className="bjp-headline-spotlight-overlay pointer-events-none select-none absolute inset-0 z-20"
                  >
                    {headline}
                  </span>
                )}
              </h2>
            </motion.div>

            {/* Kinetic Energy Divider Bar (Expands & pulses on hover) */}
            <motion.div
              aria-hidden="true"
              style={
                prefersReduced
                  ? undefined
                  : {
                      scaleX: barScaleX,
                      originX: isRightAligned ? 1 : 0,
                      translateZ: 24
                    }
              }
              className={`relative overflow-hidden rounded-full ${barGradientClass} ${
                isDesktop
                  ? `mt-2 h-[2.5px] w-12 ${isRightAligned ? 'lg:ml-auto' : ''}`
                  : 'mt-1 h-[2px] w-7'
              }`}
            >
              {!prefersReduced && (
                <span className="bjp-energy-bar-pulse absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-white/95 to-transparent" />
              )}
            </motion.div>

            {/* Body Text Layer with Cursor-Proximity Optical Focus Highlight */}
            <motion.p
              style={prefersReduced ? undefined : { x: textX, y: textY, translateZ: 14 }}
              className={`relative font-semibold text-[#182026] ${
                isDesktop
                  ? 'mt-2 text-[12.5px] leading-[1.5]'
                  : `mt-1 text-[9.5px] leading-snug ${isExpanded ? '' : 'line-clamp-2 min-[390px]:line-clamp-3'}`
              }`}
            >
              <span className="relative z-0 [text-shadow:0_1px_8px_rgba(255,253,248,0.98),0_0_3px_rgba(255,253,248,0.95)]">
                {body}
              </span>
              {!prefersReduced && (
                <span
                  aria-hidden="true"
                  className="bjp-body-spotlight-overlay pointer-events-none select-none absolute inset-0 z-10"
                >
                  {body}
                </span>
              )}
            </motion.p>

            {/* Accessible Accordion Expand-on-Click Trigger + Smooth Reveal Panel */}
            {hasAccordion && (
              <>
                <div
                  className={`relative z-20 flex ${
                    isDesktop ? 'mt-2.5' : 'mt-1.5'
                  } ${isRightAligned && isDesktop ? 'lg:justify-end' : 'justify-start'}`}
                >
                  <button
                    type="button"
                    data-testid={`${testId}-accordion-toggle`}
                    aria-expanded={Boolean(isExpanded)}
                    aria-controls={accordionPanelId}
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleExpand?.();
                    }}
                    className={`inline-flex items-center gap-1 rounded-full border font-extrabold transition-all cursor-pointer ${
                      isExpanded
                        ? 'bg-gradient-to-r from-[#FF9933]/25 to-[#126B45]/20 border-[#FF9933]/65 text-[#15191D]'
                        : 'bg-[#FFFDF8]/82 hover:bg-[#FFFDF8] border-[#D7C7AE] hover:border-[#FF9933]/75 text-[#8F3A04]'
                    } ${
                      isDesktop
                        ? 'px-2.5 py-1 text-[10.5px] min-h-[28px]'
                        : 'px-2 py-0.5 text-[9px] min-h-[24px]'
                    }`}
                  >
                    <span>{isExpanded ? collapseLabel : expandLabel}</span>
                    <ChevronDown
                      aria-hidden="true"
                      className={`transition-transform duration-300 ${
                        isDesktop ? 'w-3.5 h-3.5' : 'w-3 h-3'
                      } ${isExpanded ? 'rotate-180 text-[#0E5E3B]' : 'rotate-0 text-[#B8520A]'}`}
                    />
                  </button>
                </div>

                <AnimatePresence initial={false}>
                  {isExpanded && (
                    <motion.div
                      id={accordionPanelId}
                      data-testid={`${testId}-accordion-panel`}
                      data-accordion-ignore="true"
                      initial={prefersReduced ? false : { height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={prefersReduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
                      transition={{
                        duration: prefersReduced ? 0 : 0.34,
                        ease: [0.22, 1, 0.36, 1]
                      }}
                      className="relative z-20 overflow-hidden"
                    >
                      <div className={isDesktop ? 'pt-2.5' : 'pt-2'}>{expandedContent}</div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </>
            )}
          </div>

          {/* Interactive Actions Layer (Tight bottom-aligned across both cards) */}
          {children && (
            <motion.div
              style={prefersReduced ? undefined : { translateZ: 28 }}
              className={`relative z-20 mt-auto ${isExpanded ? 'pt-2' : 'pt-3.5'}`}
            >
              {children}
            </motion.div>
          )}
        </div>
      </motion.div>
    </div>
  );
};
