export interface SliderStepInput {
  currentIndex: number;
  totalSlides: number;
  direction: 'next' | 'prev';
}

export interface SwipeResolutionInput {
  deltaX: number;
  deltaY: number;
  thresholdPx?: number;
}

export interface AutoplayGuardInput {
  totalSlides: number;
  prefersReducedMotion: boolean;
  isUserPaused: boolean;
  isHovered: boolean;
  isFocusWithin: boolean;
  isDocumentHidden: boolean;
  autoPlayMs?: number;
}

/**
 * Wraps slide index cleanly in [0, totalSlides - 1].
 */
export function resolveNextSlideIndex(input: SliderStepInput): number {
  const { currentIndex, totalSlides, direction } = input;
  if (totalSlides <= 1) return 0;
  const safeCurrent = ((currentIndex % totalSlides) + totalSlides) % totalSlides;
  if (direction === 'next') {
    return (safeCurrent + 1) % totalSlides;
  }
  return (safeCurrent - 1 + totalSlides) % totalSlides;
}

/**
 * Clamps an arbitrary requested slide index safely within [0, totalSlides - 1].
 */
export function clampSlideIndex(index: number, totalSlides: number): number {
  if (totalSlides <= 0) return 0;
  if (!Number.isFinite(index)) return 0;
  return Math.max(0, Math.min(totalSlides - 1, Math.trunc(index)));
}

/**
 * Distinguishes intentional horizontal swipe gestures from vertical page scrolling.
 * Returns 'next' on left swipe, 'prev' on right swipe, or null if movement is vertical or short.
 */
export function resolveSwipeDirection(input: SwipeResolutionInput): 'next' | 'prev' | null {
  const threshold = input.thresholdPx ?? 42;
  const absX = Math.abs(input.deltaX);
  const absY = Math.abs(input.deltaY);
  if (absX < threshold) return null;
  if (absY > absX * 0.85) return null;
  return input.deltaX < 0 ? 'next' : 'prev';
}

/**
 * Pure autoplay guard:
 * Auto-advances ONLY when multiple slides exist, reduced motion is off,
 * user hasn't paused, pointer/keyboard focus isn't inside the slider, and tab is visible.
 */
export function shouldSliderAutoplay(input: AutoplayGuardInput): boolean {
  if (input.totalSlides <= 1) return false;
  if (input.prefersReducedMotion) return false;
  if (input.isUserPaused) return false;
  if (input.isHovered) return false;
  if (input.isFocusWithin) return false;
  if (input.isDocumentHidden) return false;
  if (typeof input.autoPlayMs === 'number' && input.autoPlayMs < 1500) return false;
  return true;
}

/**
 * Computes normalized progress percentage (0–100) for slide indicators.
 */
export function computeSlideProgressPercent(currentIndex: number, totalSlides: number): number {
  if (totalSlides <= 0) return 0;
  const safeIdx = clampSlideIndex(currentIndex, totalSlides);
  return Math.round(((safeIdx + 1) / totalSlides) * 100);
}
