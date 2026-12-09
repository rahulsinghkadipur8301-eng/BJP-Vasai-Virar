import React, { useEffect, useRef, useState } from 'react';
import { motion, useInView, useReducedMotion, useScroll, useTransform } from 'motion/react';

export interface BidirectionalRevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  distance?: number;
  scaleFrom?: number;
  enableScrollDepth?: boolean;
  depthShift?: number;
}

/**
 * Apple-inspired bidirectional scroll reveal.
 * - Uses GPU-composited `transform` and `opacity` only.
 * - Smoothly reveals on scroll down AND reverses cleanly on scroll up (`once: false`).
 * - Optional subtle scroll-linked parallax depth (`useScroll` + `useTransform`) that
 *   responds smoothly in both scroll directions without hijacking native browser scroll.
 * - Automatically disables motion when `prefers-reduced-motion: reduce` is active.
 */
export const BidirectionalReveal: React.FC<BidirectionalRevealProps> = ({
  children,
  className = '',
  delay = 0,
  distance = 24,
  scaleFrom = 0.985,
  enableScrollDepth = false,
  depthShift = 18
}) => {
  const prefersReduced = useReducedMotion();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start']
  });
  const yParallax = useTransform(scrollYProgress, [0, 1], [depthShift, -depthShift]);

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <div ref={containerRef} className={className}>
      <motion.div
        style={enableScrollDepth ? { y: yParallax } : undefined}
        initial={{ opacity: 0.15, y: distance, scale: scaleFrom }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={{ once: false, amount: 0.12 }}
        transition={{
          duration: 0.56,
          delay,
          ease: [0.22, 1, 0.36, 1]
        }}
      >
        {children}
      </motion.div>
    </div>
  );
};

export interface AnimatedCounterProps {
  value: number;
  prefix?: string;
  suffix?: string;
  className?: string;
  durationMs?: number;
}

/**
 * Smooth bidirectional numeric counter for Regional Key Statistics.
 * Animates gently when scrolling into view and honors `prefers-reduced-motion`.
 */
export const AnimatedCounter: React.FC<AnimatedCounterProps> = ({
  value,
  prefix = '',
  suffix = '',
  className = '',
  durationMs = 900
}) => {
  const prefersReduced = useReducedMotion();
  const ref = useRef<HTMLSpanElement | null>(null);
  const isInView = useInView(ref, { once: false, amount: 0.4 });
  const [displayValue, setDisplayValue] = useState<number>(value);

  useEffect(() => {
    if (prefersReduced) {
      setDisplayValue(value);
      return;
    }
    if (!isInView) {
      return;
    }
    let rafId = 0;
    const startVal = Math.max(0, Math.round(value * 0.2));
    const startTime = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / durationMs);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayValue(Math.round(startVal + (value - startVal) * eased));
      if (progress < 1) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [isInView, value, durationMs, prefersReduced]);

  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {prefix}
      {displayValue.toLocaleString('en-IN')}
      {suffix}
    </span>
  );
};
